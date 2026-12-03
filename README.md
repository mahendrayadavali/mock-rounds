# Tech Interview Mock Rounds

A free, static mock interview practice app for senior engineering roles.

- 10 tracks: LLM system design, platform engineering, Kubernetes and AWS, AI DevOps, AI engineering, AIOps, Python, classic system design, forward deployed engineering, behavioral and leadership
- A Mixed mode that draws from every track
- 132 topics and 264 questions, each with a 2-minute timer, key points, a model answer, tips on how to improve your answer and a likely follow-up
- Mock rounds of 5 to 20 questions and a 45-minute interview mode
- Progress saved in your browser only (localStorage); nothing is sent to a server

## Run it

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Add or edit questions

Each track is one file in `tracks/`. A question looks like this:

```js
Q("Question text",[
  "Key point shown to the user::keyword1|keyword2",
  "Second key point::keyword"],
  "Model answer.",
  "Likely follow-up question")
```

Keywords are matched (case-insensitive) against the typed answer to pre-tick key points. To add a track, create a new file with a `TRACK(...)` call and add a `<script src>` line for it in `index.html`.

## Not included in this static version

AI feedback on answers, accounts, synced progress and payments need a backend. They are planned for a hosted version.
