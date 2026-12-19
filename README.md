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
  <img src="./docs/simulator-preview.png" width="100%" alt="Finit in light mode. The path for 101 visits q₀, q₁, q₀ and q₁. The simulation panel explains why it is accepted." />
</p>

## Walk through a match

The default machine accepts binary strings ending in `1`. Type `101` in **Input path** to see the three transitions. Select **Run** to replay from the start, then pause or step through the path. Switch to **Machine** to see all transitions and drag the states. Try `10` to see the same machine reject a string.

Long runs show recent steps. Select **Full path** for an overview of up to 120 state visits. For larger runs, use the slider or execution history to inspect earlier steps.

- **Build:** Edit states, symbols, and transitions. Inspect the transition table and validation messages as you work.
- **Test:** Step forward or back, play a run, or test several inputs at once.
- **Take it with you:** Import and export JSON. Simulation runs locally in the browser.

The editor uses [React Flow](https://reactflow.dev/) under the [MIT license](./public/react-flow-LICENSE.txt).

## Quick start

```sh
bun install
bun run dev
```

Open [localhost:3000](http://localhost:3000) and select **Open simulator**. Finit is in development; [PLAN.md](PLAN.md) tracks what’s verified and what’s next.
