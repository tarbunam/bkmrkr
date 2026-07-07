
export class Bookmark {
    title: string
    tags: string[]
    url: string

    constructor(title: string, url: string, tags: string[]) {
        this.title = title
        this.url = url
        this.tags = tags
    }
}


export class BookmarkManager {
    static INSTANCES: Bookmark[] = [];

    static items() {
        return this.INSTANCES.slice();
    }

    static get(title: string) {
        return this.INSTANCES.find((it) => title === it.title);
    }

    static contains(title: string) {
        return this.get(title) !== undefined;
    }

    static add(elem: {title: string, tags: string[], url: string}) {
        if (this.contains(elem.title)) {
            return false;
        }

        const bookmark = new Bookmark(elem.title, elem.url, elem.tags);

        this.INSTANCES.push(bookmark);
        document.dispatchEvent(new CustomEvent("bookmarkAdded", {detail:bookmark}));

        return true;
    }

    static remove(title: string) {
        const index = this.INSTANCES.findIndex((it) => title === it.title);
        if (-1 !== index) {
            const removed = this.INSTANCES.splice(index, 1);
            document.dispatchEvent(new CustomEvent("bookmarkRemoved", {detail:removed}));
            return removed;
        }
        return [];
    }
}



export class BookmarkOrganizer {
    private static container: HTMLElement|null = null;
    private static template: HTMLTemplateElement|null = null;

    static configure() {
        this.template = document.querySelector("#tpl-bookmark");
        this.container = document.querySelector("#bookmarks");
        document.addEventListener("bookmarkAdded", () => this.render());
        document.addEventListener("bookmarkRemoved", () => this.render());
        this.render();
    }

    static render() {
        const fragment = document.createDocumentFragment();

        BookmarkManager.items().forEach((it) => {
            const elem = document.importNode(this.template!!.content, true);

            const link = elem.querySelector("a")!!;
            link.href = it.url;

            const title = elem.querySelector(".title")!!;
            title.textContent = it.title
            title.setAttribute("title", it.title);

            const tags = elem.querySelector(".tags")!!;
            it.tags.forEach((tag) => {
                const tagElem = document.createElement("li");
                tagElem.textContent = tag;
                tags.appendChild(tagElem);
            });

            const url = elem.querySelector(".url")!!;
            url.textContent = it.url;
            url.setAttribute("title", it.url);

            fragment.appendChild(elem);
        });

        this.container!!.innerHTML = "";
        this.container!!.appendChild(fragment);
    }
}
