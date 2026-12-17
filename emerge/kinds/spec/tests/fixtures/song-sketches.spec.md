# Song sketches

## 0. Purpose

Keeps every sketch of a song and the takes recorded for it, so a good idea is never lost and the best take is known.

## 2. Data Model

```
Sketch {
  id: UUID
  title: string
  key: 'C' | 'D' | 'E' | 'G' | 'A'
  bpm: int
  stage: 'idea' | 'recorded' | 'released'
}

Take {
  id: UUID
  sketch_id: UUID
  notes: string
  minutes: number
  kept: boolean
}
```

## 3. Events

- `sketch.written` — fired when a new song idea is put down.
- `sketch.staged` — fired when its stage moves on.
