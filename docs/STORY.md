# The Persimmon Promise: story flowchart and logic

Written before any code. `dialogue.js` holds the final wording; this file holds the structure.

## Flow

```mermaid
flowchart TD
  P[0 PROLOGUE: the tree. Two children, two sticks, one promise] --> H[1 THE HALL: Kuroda gives the sword with the red cord]
  H --> C1{C1 The order}
  C1 -->|Accept| R
  C1 -->|Question, asked=yes| R
  C1 -->|Silence| R
  R[2a THE RIVER: Hana will not carry the crest] --> C2{C2 The crest}
  C2 -->|Hide it +1| V
  C2 -->|Show it 0| V
  C2 -->|Threaten her -2| V
  C2 -->|Silence 0| V
  V[2b THE BURNED VILLAGE: marked arrows, no silver] --> D1[[DUEL 1: masked man]]
  D1 -->|lose| D1
  D1 -->|win| C3{C3 The beaten guard}
  C3 -->|Spare +1| S
  C3 -->|Kill -1| S
  C3 -->|Silence: he runs, counts as spared, 0| S
  S[Hana shows Aki's purse, points to the shrine] --> D2[[DUEL 2: Aki]]
  D2 -->|lose| D2
  D2 -->|win| C4{C4 Aki is open}
  C4 -->|Strike -2| O
  C4 -->|Hold back +1| O
  C4 -->|Lower the sword +2| O
  C4 -->|Freeze 0| O
  O[3 THE SHRINE: Hana tells Aki what she saw. The sealed order. Ren carried it.] --> C5{C5 The promise}
  C5 -->|Honour +2| T
  C5 -->|Dodge -1| T
  C5 -->|Dismiss -2| T
  C5 -->|Silence -1| T
  T[4 TORCHES: the red cord led them here] --> C6{C6 The choice}
  C6 -->|Obey| E1
  C6 -->|Escape| E2
  C6 -->|Together, trust 3 or more| E3
  C6 -->|Together, trust under 3| X[Aki refuses and says why] --> C6b{C6b}
  C6 -->|Time runs out| C6b
  C6b -->|Obey| E1
  C6b -->|Escape, also the time-out| E2
  E1[[DUEL 3: Aki]] --> E1b[Order burned. Kuroda names Hana. The only answer is Yes, my lord.] --> END1((OBEY))
  E2[[DUEL 3: the guards]] --> E2b[Months later: a persimmon and a peeled stick] --> END2((ESCAPE))
  E3[Kuroda's hall. The order is read.] --> E3a[[DUEL 3: Kuroda]] --> E3b[The sword is returned. The tree. Two children.] --> END3((TOGETHER))
```

Every duel loss replays only that duel. Every choice has a time-out branch, so there are no dead ends.

## Trust

Starts at 0. TOGETHER needs 3 or more.

| Source | Best | Worst | How Aki knows |
|---|---|---|---|
| C1 asked Kuroda why | +1 | 0 | Ren says so at the shrine, when Aki asks |
| C2 Hana and the crest | +1 | -2 | Hana was there and tells Aki |
| C3 the beaten guard | +1 | -1 | Hana was there and tells Aki |
| C4 the reunion duel | +2 | -2 | Aki was in it |
| C5 the promise | +2 | -2 | Aki asked |

Range -7 to +7. When Aki refuses TOGETHER, the reason given is the worst thing Ren did, in this order:
struck Aki, dismissed the promise, threatened Hana, killed the guard, dodged the promise, otherwise "you are only half here".

## Who knows what, and when

| Fact | Known by | How it reaches Ren |
|---|---|---|
| Kuroda ordered the burning | Kuroda, his guards, Aki, Hana suspects | Marked arrows (2b), masked guard (2b), the order (3) |
| Aki ferried survivors with own savings | Aki, Hana | Hana shows the purse (2b); Ren was there when Aki bought it |
| Ren carried the sealed order to Aki | Aki only. Ren carried a letter, not knowing the contents | Aki (3) |
| The red cord marks Ren for the trackers | Kuroda, his guards | Masked guard spots it (2b), Aki works it out (4) |
| How Ren treated Hana | Ren, Hana | Hana arrives at the shrine and says it |
| Hana helped Aki | Aki, Hana, the masked guard, then the trackers | So Kuroda can name her in OBEY |

## Clues planted and paid off

1. "You have carried my letters six years and never asked what was in one." (1) -> Ren carried the order to burn the village. (3)
2. "Keep the red cord on the scabbard. My men will know you by it." (1) -> the guard hesitates at it (2b) -> it led the torches to Aki (4) -> in ESCAPE Ren uses it to lead them the wrong way.
3. "Aki will let you come close." (1) -> Aki does not. (3)
4. "Stole the tax silver." (1) -> "That village paid in rice. What silver?" (2b)
5. Aki's patched purse. (2b)
6. Aki always cheated by going low. (0) -> the reunion duel opens low. (3)
7. The sticks. (0) -> ESCAPE leaves one beside the persimmon; TOGETHER gives them to two children.
8. The spared guard. (2b) -> in TOGETHER he is first to lay down his weapon. If he was killed, an old steward who knows the seal does it instead.

## What changed from the example, and why

- **Prologue added.** We see the promise made, so it costs something later and the last scene can echo it.
- **Ren delivered the order.** Ren now has a share in the guilt, so the choice is not only about loyalty.
- **The red cord.** Explains how Ren was followed using something the player has looked at since scene 1.
- **Hana comes to the shrine.** Otherwise Aki could not know how Ren treated her.
- **Spare or kill the masked guard.** Gives Duel 1 a consequence and pays off in the last ending.
- **OBEY ends on a choice with one answer.** It shows what obeying has cost.
