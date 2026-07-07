import uFuzzy from '@leeoniya/ufuzzy'
import { type Bookmark, BookmarkManager } from './bookmarks'
import { type Engine, EngineManager, type EngineChangedEvent } from './engines'
import { HistoryManager } from './history'


export class SearchResult {
    type: string
    title: string
    hint: string
    url: string

    constructor(elem: {type: string, title: string, hint: string, url: string}) {
        this.title = elem.title;
        this.type = elem.type;
        this.hint = elem.hint;
        this.url = elem.url;
    }
}


export class SearchManager {
    private static fuzzy = new uFuzzy({intraMode: 1});
    private static bookmarkStack: string[] = [];
    private static engineStack: string[] = [];
    private static historyStack: string[] = [];
    private static isEngineActive: boolean|null = null;

    static maxResults = 20;
    static maxEngineResults = 3;
    static maxHistoryResults = 3;
    static maxBookmarkResults = 20;

    static {
        document.addEventListener("bookmarkAdded", () => this.indexBookmarks());
        document.addEventListener("bookmarkRemoved", () => this.indexBookmarks());
        document.addEventListener("engineAdded", () => this.indexEngines());
        document.addEventListener("engineRemoved", () => this.indexEngines());
        document.addEventListener("searchHistoryUpdated", () => this.indexHistory());
        document.addEventListener("engineChanged", (e: EngineChangedEvent) => this.isEngineActive = (null !== e.detail?.current));
    }

    static searchBookmarks(needle: string) {
        return this.fuzzySearch({
            needle,
            maxResults: this.maxBookmarkResults,
            haystack: this.bookmarkStack,
            itemSource: () => BookmarkManager.items(),
        }).map((it: Bookmark) => new SearchResult({
            type: "bookmark",
            title: it.title,
            hint: it.url,
            url: it.url,
        }));
    }

    static searchEngines(needle: string) {
        return this.fuzzySearch({
            needle,
            maxResults: this.maxEngineResults,
            haystack: this.engineStack,
            itemSource: () => EngineManager.items(),
        }).map((it: Engine) => new SearchResult({
            type: "engine",
            title: it.title,
            hint: it.shortcut,
            url: "",
        }));
    }

    static searchHistory(needle: string, maxResults: number) {
        return this.fuzzySearch({
            needle,
            maxResults: 2*maxResults,
            haystack: this.historyStack,
            itemSource: () => HistoryManager.items(),
        }).map(
            ({query,engine}) => ({query, engine: EngineManager.get(engine)})
        ).filter(
            (it) => it.engine && (!this.isEngineActive || EngineManager.active() === it.engine)
        ).slice(
            0, maxResults
        ).map((it) => new SearchResult({
            type: "history",
            title: it.query,
            hint: it.engine?.title || "",
            url: it.engine?.expand(it.query) || "",
        }));
    }

    static search(expr: string) {
        const results = [];

        if (this.isEngineActive) {
            results.push(...this.searchHistory(expr, this.maxResults));
        } else {
            results.push(...this.searchEngines(expr));
            results.push(...this.searchHistory(expr, this.maxHistoryResults));
            results.push(...this.searchBookmarks(expr));
        }

        return results.slice(0, this.maxResults);
    }


    private static fuzzySearch(search: {needle: string, maxResults: number, haystack: any, itemSource: any}) {
        const [_, info, order] = this.fuzzy.search(search.haystack, search.needle, 1);

        if (order) {
            const items = search.itemSource();
            return order.slice(0, search.maxResults).map((index) => items[info.idx[index]!!]);
        }

        return [];
    }


    private static indexBookmarks() {
        this.bookmarkStack.splice(0);
        this.bookmarkStack.push(...BookmarkManager.items().map(
            (it) => `${it.title}\t${it.tags}\t${it.url}`
        ));
    }

    private static indexEngines() {
        this.engineStack.splice(0);
        this.engineStack.push(...EngineManager.items().map(
            (it) => `${it.shortcut}\t${it.title}`
        ));
    }

    private static indexHistory() {
        this.historyStack.splice(0);
        this.historyStack.push(...HistoryManager.items().map(
            (it) => it.query
        ));
    }
}
