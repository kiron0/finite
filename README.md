<p align="center">
  <img src="./public/logo.svg" width="56" height="56" alt="" />
</p>

<h1 align="center">Finit</h1>

<p align="center">
  <strong>See why a string is accepted or rejected.</strong><br />
  Build and step through DFA, NFA, and ε-NFA machines in English or বাংলা.
</p>

<p align="center">
  <a href="#quick-start"><strong>Try it locally</strong></a>
  &nbsp;·&nbsp;
  <a href="#walk-through-a-match">See how it works</a>
  &nbsp;·&nbsp;
  <a href="./PLAN.md">Roadmap</a>
</p>

<p align="center">
  <img src="./docs/simulator-preview.png" width="100%" alt="Finit in light mode. The transition from q₀ to q₁ is highlighted after reading 1, and the next symbol is 0." />
</p>

## Walk through a match

The default machine accepts binary strings ending in `1`. Enter `101` and select **Run**, then advance one step at a time. Finit highlights the states and edges in use, shows what it just read, and tells you what comes next. Try `10` to see the same machine reject a string.

- **Build:** Edit states, symbols, and transitions. Inspect the transition table and validation messages as you work.
- **Test:** Step forward or back, play a run, or test several inputs at once.
- **Take it with you:** Import and export JSON. Simulation runs locally in the browser.

The editor uses [React Flow](https://reactflow.dev/) under the [MIT license](./public/react-flow-LICENSE.txt).

## Quick start

```sh
bun install
bun run dev
```

Open [localhost:3000](http://localhost:3000) and select **Open simulator** or **Simulator**. Finit is in development; [PLAN.md](PLAN.md) tracks what’s verified and what’s next.
