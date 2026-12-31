<p align="center"><img src="media/bob-face.svg" width="120" alt="Bob's face"></p>

<h1 align="center">Working Bob</h1>

<p align="center">Don't pick an AI. Pick the best diff.</p>

<p align="center">
  <a href="https://github.com/ThanksBob-WorkingBob/workingbob-appPC/releases/latest/download/WorkingBob-Beta-Windows-en.exe"><img src="media/download-windows.svg" height="46" alt="Download for Windows"></a>&nbsp;
  <a href="https://github.com/ThanksBob-WorkingBob/workingbob-appPC/releases/latest/download/WorkingBob-Beta-Linux-en.deb"><img src="media/download-linux.svg" height="46" alt="Download for Linux"></a>
</p>

<p align="center">
  <a href="#install">How to install</a> ·
  <a href="https://thanksbob.app/en/workingbob">Website</a> ·
  <a href="../../issues/new/choose">Ideas</a> ·
  <a href="#just-here-for-the-samurai">Samurai</a>
</p>

![A test fails, three AIs fix the bug, their diffs are compared, one is kept, the test passes and the fix is committed](media/working-bob.webp)

<p align="center"><sub>Filmed in the real app with a real bug and real tests. The AI answers were scripted, and the film is slightly sped up.</sub></p>

Working Bob is a desktop app that gives one coding task to several AIs. Each one works in its own copy of your repository. You compare the diffs, keep one, run your tests and commit, all in the same window.

Use the AI subscription you already have, your own API keys, or an open source AI running on your computer. Free during the beta.

## Install

**Windows:** [download the installer](https://github.com/ThanksBob-WorkingBob/workingbob-appPC/releases/latest/download/WorkingBob-Beta-Windows-en.exe). The app isn't signed yet, so Windows shows a blue warning. Choose **More info**, then **Run anyway**.

**Debian and Ubuntu:** [download the .deb](https://github.com/ThanksBob-WorkingBob/workingbob-appPC/releases/latest/download/WorkingBob-Beta-Linux-en.deb), then:

```bash
sudo apt install ./WorkingBob-Beta-Linux-en.deb
```

**macOS:** not ready yet. Watch this repository to hear about it.

Then open a folder, connect an AI and ask for something. You can check your download with [SHA256.txt](https://github.com/ThanksBob-WorkingBob/workingbob-appPC/releases/latest/download/SHA256.txt).

## What you get

- **A real workspace.** Editor, terminal, Git, pull requests and a browser, next to the chat.
- **The last word.** By default, changes wait for your approval, new commands ask first, and you can go back to an earlier point.
- **Skills.** Write down how you want a task done, once, and use it with any AI. The skills you already have for Claude Code and Codex show up too.
- **Agents.** A request that runs again on a schedule, or when you ask for it. The app has to be open.
- **A queue.** Keep typing while the AI works. Your messages wait their turn, and you can edit one or move it to the front.
- **The bill.** The cost of each answer, and a monthly limit you choose.
- **Your choice of AI.** Claude Code, Codex, or a key from Anthropic, OpenAI, Google, Mistral, xAI, DeepSeek, Groq or OpenRouter.
- **Bob.** Leave the app alone for a minute and he draws his sword.

Claude Code and Codex follow their own settings, and can write to your files without a review.

<p align="center"><img src="media/bob.webp" width="440" alt="Bob, a small blue samurai, slices the words bug, 404, null and NaN"><br><sub>Bob, one minute after you stop typing.</sub></p>

## Just here for the samurai?

You don't need the app. Put `bob` in front of any slow command:

```bash
npx github:ThanksBob-WorkingBob/working-bob npm test
```

<img src="media/terminal.webp" width="640" alt="Bob slices bugs, 404s and nulls in the terminal while the tests run">

He fights while it runs, then steps aside: you get the full output, and the exit code stays the same. No dependencies, nothing sent anywhere. Needs Node 18 or later.

To keep him around:

```bash
npm install -g github:ThanksBob-WorkingBob/working-bob
```

| | |
|---|---|
| `bob` | Watch him fight. Any key to stop. |
| `bob npm test` | Run a command with Bob on guard. |
| `bob -- cmd` | Same, when the command starts with a dash. |
| `NO_BOB=1` | Run the command without him. |

He stays out of the way in CI, in pipes and in very small windows. The output appears when the command ends, so keep him for tests and builds, not for commands that ask you questions.

## Have a say

- [Suggest an idea](../../issues/new?template=idea.yml), and vote with 👍 on the ones you want.
- [Report a bug](../../issues/new?template=bug.yml). Bob will sharpen the sword.
- Know a word he should slice? [Send it](../../issues/new?template=slice.yml).

## Is it open source?

**The samurai is.** His code in this repository is under the [MIT licence](LICENSE).

**The Working Bob app isn't.** It is free to download during the beta, and its code is not under an open source licence.

**The character is Bob's own.** You can share this tool with him in it, but [the drawings](ARTWORK.md) can't be reused elsewhere.

<sub>AI names and logos belong to their owners. Working Bob is not made or endorsed by them.</sub>
