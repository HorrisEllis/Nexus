# How to write a part

A part is one file. It says what it remembers and what it can be asked. Nothing else: no id, no name for its place, no imports, no version.
The core finds it, connects it and keeps what it remembers.

Put it in a folder of its own name, inside the core's folder: `counter/counter.eg`

```
component Counter {
  state { n: 0, last: "" }
  in add(x: { by: num, who: string }) {
    if x.by < 0 { raise("by must be 0 or more") }
    state.n = state.n + x.by
    state.last = x.who
  }
  in clear(x: {}) {
    state.n = 0
    state.last = ""
  }
}
```

- `state { name: value, name: value }` is what it remembers, and the value each one starts with. A real value, never a type: `items: []`, not `items: list`.
- `in name(x: { field: type }) { ... }` is one thing it can be asked. The types are `num`, `string`, `bool`, `list` and `map`. What it was asked with is `x.field`.
- Change what it remembers with `state.name = value`.
- `raise("why")` refuses: nothing is changed.
- Conditions: `if a == b { ... } else { ... }`. Also `and`, `or`, `not`.
- A variable: `let a = 1` never changes, `var b = 1` can.
- A list: `state.items = state.items + [x.item]` adds one. `len(state.items)` counts them. `for i in state.items { ... }` goes through them.
- Text: `"hello {x.name}"` puts a value in the text. `+` joins two texts.
- One statement on each line. No `;`, no `return` in an `in`.

## A function

A function is one file too, in a folder inside the part's folder. The folder is what the part calls it by: `counter/sums/twice.eg`

```
fn twice(x: num): num = x * 2
```

- The part uses it as `sums.twice(x.by)`.
- A function beside it calls it by its name alone: `twice(3)`.
- Say the types: the core refuses what does not fit, and keeps how often it ran, who called it and why it refused.
