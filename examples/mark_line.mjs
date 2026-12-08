import { Parser } from "htmlparser2";

function events(data, step) {
    const ev = [];
    let buf = "";
    function flush() {
        if (buf) {
            ev.push(`T:${JSON.stringify(buf)}`);
            buf = "";
        }
    }
    const handler = {
        onparserinit() {},
        onreset() {},
        onend() {},
        onerror() {
            flush();
            ev.push("E");
        },
        onclosetag(name, implied) {
            flush();
            ev.push(`C:${name}${implied ? "*" : ""}`);
        },
        onopentagname(name) {
            flush();
            ev.push(`O:${name}`);
        },
        onattribute() {},
        onopentag() {},
        ontext(text) {
            buf += text;
        },
        oncomment(text) {
            flush();
            ev.push(`M:${JSON.stringify(text)}`);
        },
        oncdatastart() {},
        oncdataend() {},
        oncommentend() {},
        onprocessinginstruction(name, data) {
            flush();
            ev.push(`P:${name}=${JSON.stringify(data)}`);
        },
    };
    const parser = new Parser(handler, { decodeEntities: true });
    if (!step) parser.end(data);
    else {
        for (let i = 0; i < data.length; i += step) parser.write(data.slice(i, i + step));
        parser.end();
    }
    flush();
    return ev.join(" ");
}

const samples = [
    ["score", "<?score 12.50?>"],
    ["body", "<?score a>b?>"],
    ["note", "<?note a>b?>"],
    ["com", "<!--a>b-->"],
    ["para", "<p>a&amp;b</p>"],
    ["mix", "<?score a>b?><p>a&amp;b</p><?note a>b?>"],
    ["br", "<br>"],
];

for (const [name, data] of samples) {
    const line = events(data, 0);
    const one = events(data, 1) === line ? 1 : 0;
    const trip = events(data, 3) === line ? 1 : 0;
    console.log(name, "line", line, "one", one, "trip", trip);
}
