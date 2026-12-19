export interface Lesson {
  slug: string
  example: string
  input: string
  notation: string
}

export const lessons: Lesson[] = [
  {
    slug: "introduction",
    example: "ends-in-1",
    input: "1011",
    notation: String.raw`M = (Q, \Sigma, \delta, q_0, F)`,
  },
  {
    slug: "alphabets-and-strings",
    example: "length-divisible-by-3",
    input: "010",
    notation: String.raw`\Sigma^* = \{\varepsilon\} \cup \Sigma \cup \Sigma^2 \cup \cdots,\quad |\varepsilon| = 0`,
  },
  {
    slug: "states-and-transitions",
    example: "no-consecutive-1s",
    input: "1010",
    notation: String.raw`\delta(q, a) = p`,
  },
  {
    slug: "dfa",
    example: "ends-in-01",
    input: "1101",
    notation: String.raw`\delta : Q \times \Sigma \to Q`,
  },
  {
    slug: "nfa",
    example: "nfa-ends-in-01",
    input: "1101",
    notation: String.raw`\delta : Q \times \Sigma \to \mathcal{P}(Q)`,
  },
  {
    slug: "epsilon-nfa",
    example: "a-star-b-star",
    input: "aabb",
    notation: String.raw`\delta : Q \times (\Sigma \cup \{\varepsilon\}) \to \mathcal{P}(Q)`,
  },
  {
    slug: "epsilon-closure",
    example: "epsilon-cycle",
    input: "aa",
    notation: String.raw`E(S) = S \cup \{\, r \mid p \in E(S),\ r \in \delta(p, \varepsilon) \,\}`,
  },
  {
    slug: "transition-tables",
    example: "even-zeros",
    input: "1001",
    notation: String.raw`\delta(q_i, a_j) \text{ at row } q_i,\ \text{column } a_j`,
  },
  {
    slug: "extended-transition-function",
    example: "odd-ones",
    input: "0110",
    notation: String.raw`\hat\delta(q, \varepsilon) = q,\quad \hat\delta(q, wa) = \delta(\hat\delta(q, w), a)`,
  },
  {
    slug: "nfa-to-dfa",
    example: "nfa-third-from-end-1",
    input: "0100",
    notation: String.raw`\delta_D(S, a) = E\Big(\bigcup_{p \in S} \delta_N(p, a)\Big)`,
  },
  {
    slug: "dfa-minimization",
    example: "contains-101",
    input: "0101",
    notation: String.raw`p \equiv q \iff \forall w \in \Sigma^*:\ \hat\delta(p, w) \in F \Leftrightarrow \hat\delta(q, w) \in F`,
  },
  {
    slug: "regular-languages",
    example: "binary-divisible-by-3",
    input: "1001",
    notation: String.raw`L \text{ is regular} \iff L = L(M) \text{ for some DFA } M`,
  },
  {
    slug: "automata-equivalence",
    example: "nfa-contains-ab",
    input: "bab",
    notation: String.raw`L(M_1) = L(M_2) \iff L(M_1) \mathbin{\triangle} L(M_2) = \emptyset`,
  },
  {
    slug: "closure-properties",
    example: "nfa-starts-or-ends-with-a",
    input: "bba",
    notation: String.raw`L_1 \cup L_2,\ L_1 \cap L_2,\ \overline{L},\ L_1 L_2,\ L^*`,
  },
]

export function findLesson(slug: string) {
  const index = lessons.findIndex((lesson) => lesson.slug === slug)
  return index < 0 ? null : { lesson: lessons[index], index }
}
