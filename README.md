# Finit

Build a finite automaton, then step through an input to see what happens next and why the machine accepts or rejects it.

Finit is an interactive DFA, NFA, and ε-NFA simulator for learning Theory of Computation. The interface is available in English and বাংলা, and machines can use Bangla input symbols.

## Start with an example

The default DFA accepts binary strings that end in `1`. Run `101`, then advance one step at a time. The canvas highlights the active states and traversed edges, and the step readout shows the next input symbol. Try `10` to see a rejection.

You can edit states and transitions, inspect validation messages and the transition table, test several strings at once, and import or export a machine as JSON. Simulation runs in your browser.

## Run locally

```sh
bun install
bun run dev
```

Open [localhost:3000](http://localhost:3000) and choose **Try the simulator**.

Finit is in development. See [PLAN.md](PLAN.md) for the roadmap and verified milestones.
