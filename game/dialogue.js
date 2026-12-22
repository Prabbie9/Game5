/* ============================================================================
   THE PERSIMMON PROMISE: every word in the game
   ============================================================================
   Edit this file in any text editor (Notepad, TextEdit in plain-text mode, VS Code),
   save it, then reload index.html.

   A LINE LOOKS LIKE THIS
     { id: "H01", who: "KURODA", time: "auto", text: "Closer, Ren." },

     id     Never change it. The game finds the line by it, and a voice file for this
            line must be called  voices/H01.mp3  (or .ogg, .wav, .m4a).
     who    The speaker. The name shown on screen is set in "speakers" below.
     time   "auto"  = on screen for as long as the text takes to read.
            a number = seconds on screen, for example  time: 4.5
            If a voice file exists, the voice's length is used instead.
     text   What is said. Keep the quote marks around it. To put a quote mark
            inside the text, use a curly one, or type  \"

   Choices are at the end of the file. Mind the commas between lines.
   ============================================================================ */

window.DIALOGUE = {

  timing: {
    charactersPerSecond: 15,   // lower = lines without a voice stay longer
    shortestLine: 1.7,         // seconds
    pauseAfterLine: 0.35       // seconds of quiet after each line
  },

  speakers: {
    REN: "Ren", AKI: "Aki", KURODA: "Lord Kuroda", HANA: "Hana",
    GUARD: "Masked man", STEWARD: "Old steward",
    REN_CHILD: "Ren", AKI_CHILD: "Aki", CHILD_A: "Child", CHILD_B: "Other child",
    CAPTION: ""               // words on the paper, nobody speaks them
  },

  lines: [

    /* ---------- PROLOGUE: UNDER THE TREE --------------------------------- */
    { id: "P01", who: "AKI_CHILD", time: "auto", text: "Dead. You're dead. Lie down." },
    { id: "P02", who: "REN_CHILD", time: "auto", text: "You went low again. That's cheating." },
    { id: "P03", who: "AKI_CHILD", time: "auto", text: "It's only cheating because it works." },
    { id: "P04", who: "REN_CHILD", time: "auto", text: "One day a lord will order us to fight. Father says it happens." },
    { id: "P05", who: "AKI_CHILD", time: "auto", text: "Then we promise now. Before any lord gets to ask." },
    { id: "P06", who: "REN_CHILD", time: "auto", text: "Never draw on each other..." },
    { id: "P07", who: "AKI_CHILD", time: "auto", text: "...for another's sake." },
    { id: "P08", who: "AKI_CHILD", time: "auto", text: "For persimmons, though, I'll finish you." },

    /* ---------- 1. THE ORDER ---------------------------------------------- */
    { id: "H00", who: "CAPTION", time: 3.2, text: "Fifteen years later" },
    { id: "H01", who: "KURODA", time: "auto", text: "Closer, Ren. You kneel as if the floor might bite." },
    { id: "H02", who: "KURODA", time: "auto", text: "Six years you have carried my letters. You never once asked what was in one. Do you know how rare that is?" },
    { id: "H03", who: "REN", time: "auto", text: "It wasn't my place, my lord." },
    { id: "H04", who: "KURODA", time: "auto", text: "No. That is exactly what I mean." },
    { id: "H05", who: "KURODA", time: "auto", text: "This was forged for your hand. Take it." },
    { id: "H06", who: "KURODA", time: "auto", text: "Keep the red cord on the scabbard. My men will know you by it." },
    { id: "H07", who: "REN", time: "auto", text: "I've done nothing to earn this." },
    { id: "H08", who: "KURODA", time: "auto", text: "Not yet." },
    { id: "H09", who: "KURODA", time: "auto", text: "Aki burned Kawabe village. Took the tax silver, and ran." },
    { id: "H10", who: "REN", time: "auto", text: "Aki wouldn't." },
    { id: "H11", who: "KURODA", time: "auto", text: "I had the same thought. I sat with it a whole night." },
    { id: "H12", who: "KURODA", time: "auto", text: "I could send forty men. Aki would kill ten. But you... Aki will let you come close." },

    // choice C1. If Ren accepts:
    { id: "H20", who: "REN", time: "auto", text: "I'll go tonight, my lord." },
    { id: "H21", who: "KURODA", time: "auto", text: "You see? Anyone else would have made me explain." },
    // if Ren questions him:
    { id: "H30", who: "REN", time: "auto", text: "Why would Aki burn a village, my lord? For silver?" },
    { id: "H31", who: "KURODA", time: "auto", text: "Why does a good dog bite? I find the answer matters less than the child who was bitten." },
    { id: "H32", who: "KURODA", time: "auto", text: "Ask Aki, if you like. Only don't wait for the answer." },
    // if Ren says nothing:
    { id: "H40", who: "KURODA", time: "auto", text: "Silence. Good. Grief should be quiet." },
    // all:
    { id: "H50", who: "KURODA", time: "auto", text: "Aki was seen at the river crossing. Start there." },
    { id: "H51", who: "KURODA", time: "auto", text: "And Ren. Eat something first. You look thin." },

    /* ---------- 2. THE ROAD: THE RIVER ------------------------------------ */
    { id: "R01", who: "HANA", time: "auto", text: "Boat's full." },
    { id: "R02", who: "REN", time: "auto", text: "There's no one in it." },
    { id: "R03", who: "HANA", time: "auto", text: "There's you, and that thing on your chest. I don't carry that crest." },
    { id: "R04", who: "HANA", time: "auto", text: "The last men who wore it paid me well. That night I watched the smoke go up." },

    // choice C2. If Ren hides the crest:
    { id: "R10", who: "REN", time: "auto", text: "There. No crest. Just someone who needs to cross." },
    { id: "R11", who: "HANA", time: "auto", text: "Came off easy, didn't it? Now the red cord. No? Then I still know whose you are." },
    // if Ren shows it:
    { id: "R20", who: "REN", time: "auto", text: "I serve that house. I won't pretend I don't." },
    { id: "R21", who: "HANA", time: "auto", text: "Honest, at least. Get in. I want you to see what you serve." },
    // if Ren threatens her:
    { id: "R30", who: "REN", time: "auto", text: "I'm not asking." },
    { id: "R31", who: "HANA", time: "auto", text: "There it is. Took you less time than most." },
    { id: "R32", who: "HANA", time: "auto", text: "Sit in the front. Where I can see your hands." },
    // if Ren says nothing:
    { id: "R40", who: "HANA", time: "auto", text: "Nothing to say? Nor have the dead. Get in. Somebody from that house should look at them." },
    // all, on the water:
    { id: "R50", who: "REN", time: "auto", text: "Did you see who burned it?" },
    { id: "R51", who: "HANA", time: "auto", text: "Ask the village. It has more to say than I do." },

    /* ---------- 2. THE ROAD: KAWABE VILLAGE ------------------------------- */
    { id: "V01", who: "REN", time: "auto", text: "These arrows. That's Kuroda's mark." },
    { id: "V02", who: "HANA", time: "auto", text: "Say it louder. Maybe the roofs will hear." },
    { id: "V03", who: "REN", time: "auto", text: "Aki could have taken the arrows. When the silver went." },
    { id: "V04", who: "HANA", time: "auto", text: "What silver? Kawabe paid its tax in rice. Nobody here ever held a silver coin." },
    { id: "V05", who: "GUARD", time: "auto", text: "You talk too much, ferrywoman." },
    { id: "V06", who: "GUARD", time: "auto", text: "Red cord? You're his. Then stand aside. She's the last one who saw." },
    { id: "V07", who: "REN", time: "auto", text: "The last one who saw what?" },
    // after DUEL 1:
    { id: "V20", who: "GUARD", time: "auto", text: "I know you. You're the one who carries the letters." },
    { id: "V21", who: "REN", time: "auto", text: "Who lit these roofs?" },
    { id: "V22", who: "GUARD", time: "auto", text: "I lit what I was told to light. So would you." },

    // choice C3. If Ren spares him:
    { id: "V30", who: "REN", time: "auto", text: "Run. And think about what you lit." },
    { id: "V31", who: "GUARD", time: "auto", text: "He'll ask me what I saw." },
    { id: "V32", who: "REN", time: "auto", text: "Then try telling him the truth." },
    // if Ren kills him:
    { id: "V35", who: "HANA", time: "auto", text: "He was on the same leash as you. You know that?" },
    // if Ren freezes, and he gets away:
    { id: "V38", who: "HANA", time: "auto", text: "You froze. He didn't." },
    // all:
    { id: "V40", who: "HANA", time: "auto", text: "You want to know about Aki? Here. Hold it." },
    { id: "V41", who: "REN", time: "auto", text: "This is Aki's purse. I sewed that patch." },
    { id: "V42", who: "HANA", time: "auto", text: "Two years' pay in it. It bought nineteen crossings. Children first." },
    { id: "V43", who: "HANA", time: "auto", text: "Aki stood in the river to the chest and passed them up to me." },
    { id: "V44", who: "REN", time: "auto", text: "Aki got them out." },
    { id: "V45", who: "HANA", time: "auto", text: "There's an old shrine, by a persimmon tree. Go on ahead. I'll bring bandages." },
    { id: "V46", who: "REN", time: "auto", text: "I know the tree." },

    /* ---------- 3. THE REUNION -------------------------------------------- */
    { id: "A01", who: "AKI", time: "auto", text: "I hoped he'd send someone I could hate." },
    { id: "A02", who: "REN", time: "auto", text: "Aki. You're bleeding." },
    { id: "A03", who: "AKI", time: "auto", text: "New sword. Red cord. He dressed you up for it." },
    { id: "A04", who: "REN", time: "auto", text: "I came to talk." },
    { id: "A05", who: "AKI", time: "auto", text: "They all came to talk." },
    // during DUEL 2:
    { id: "A06", who: "REN", time: "auto", text: "You went low." },
    { id: "A07", who: "AKI", time: "auto", text: "You remembered." },

    // choice C4. If Ren strikes:
    { id: "A10", who: "AKI", time: "auto", text: "There. That's what he paid for." },
    { id: "A11", who: "REN", time: "auto", text: "Aki. I didn't mean to." },
    { id: "A12", who: "AKI", time: "auto", text: "You did. For a second, you did." },
    // if Ren holds back:
    { id: "A20", who: "AKI", time: "auto", text: "You had me. Why did you stop?" },
    { id: "A21", who: "REN", time: "auto", text: "Because I had you." },
    // if Ren lowers the sword:
    { id: "A30", who: "AKI", time: "auto", text: "Pick it up. Pick it up, Ren! I could kill you." },
    { id: "A31", who: "REN", time: "auto", text: "I know. You always could." },
    // if Ren freezes:
    { id: "A38", who: "AKI", time: "auto", text: "Your hands are shaking." },
    { id: "A39", who: "REN", time: "auto", text: "So are yours." },

    // Hana arrives and tells Aki what she saw:
    { id: "A40", who: "HANA", time: "auto", text: "Enough, both of you. I've carried too many bodies this month." },
    { id: "A41a", who: "HANA", time: "auto", text: "This one took the crest off when I asked. Hated it. Did it." },
    { id: "A41b", who: "HANA", time: "auto", text: "This one wore the crest right up to my boat. But was honest about it." },
    { id: "A41c", who: "HANA", time: "auto", text: "This one put a hand on a sword to get across my river. You should know that." },
    { id: "A41d", who: "HANA", time: "auto", text: "This one wouldn't say a word about the crest. Not one." },
    { id: "A42a", who: "HANA", time: "auto", text: "Then stood between me and a blade, and let the man live after." },
    { id: "A42b", who: "HANA", time: "auto", text: "Then saved my life, and killed a man who was already on his knees." },
    { id: "A42c", who: "HANA", time: "auto", text: "Then stopped the man who came to kill me. And let him slip off." },
    { id: "A43a", who: "AKI", time: "auto", text: "From Hana, that's a love song." },
    { id: "A43b", who: "AKI", time: "auto", text: "So that's what six years in his house does." },
    { id: "A43c", who: "AKI", time: "auto", text: "That sounds like Ren. Halfway there." },

    // did Ren question Kuroda in the hall?
    { id: "A44", who: "AKI", time: "auto", text: "Did you even ask him why I'd do it?" },
    { id: "A45a", who: "REN", time: "auto", text: "I asked. He told me not to wait for your answer." },
    { id: "A46a", who: "AKI", time: "auto", text: "And here you are. Waiting." },
    { id: "A45b", who: "REN", time: "auto", text: "No." },
    { id: "A46b", who: "AKI", time: "auto", text: "Well. That's honest." },

    // the order:
    { id: "A50", who: "AKI", time: "auto", text: "Here. That's his seal. Read it." },
    { id: "A51", who: "REN", time: "auto", text: "\u201cKawabe hid rice from the tax. Burn it. Leave no one to complain.\u201d" },
    { id: "A52", who: "REN", time: "auto", text: "This is addressed to you." },
    { id: "A53", who: "AKI", time: "auto", text: "I said no. So he sent others. I kept the paper, and got out who I could." },
    { id: "A54", who: "REN", time: "auto", text: "When did he give you this?" },
    { id: "A55", who: "AKI", time: "auto", text: "He didn't. You did." },
    { id: "A56", who: "AKI", time: "auto", text: "At the gate, in the rain. You put it in my hand and asked if I'd eaten." },
    { id: "A57", who: "REN", time: "auto", text: "I didn't know what it said." },
    { id: "A58", who: "AKI", time: "auto", text: "I know. You never asked." },

    // the promise:
    { id: "A60", who: "AKI", time: "auto", text: "You said something to me once, under this tree. Do you still have it?" },
    // choice C5. If Ren honours it:
    { id: "A61", who: "REN", time: "auto", text: "Never draw on each other for another's sake." },
    { id: "A62", who: "REN", time: "auto", text: "I broke it today. I won't again." },
    { id: "A63", who: "AKI", time: "auto", text: "...You still say it like you're ten." },
    // if Ren dodges:
    { id: "A65", who: "REN", time: "auto", text: "We were children, Aki." },
    { id: "A66", who: "AKI", time: "auto", text: "We were. We were better at it." },
    // if Ren dismisses it:
    { id: "A68", who: "REN", time: "auto", text: "Sticks and fruit. That's all it was." },
    { id: "A69", who: "AKI", time: "auto", text: "Then I've been carrying it alone. No wonder it got heavy." },
    // if Ren says nothing:
    { id: "A70", who: "AKI", time: "auto", text: "You can't even say it." },

    /* ---------- 4. THE CHOICE --------------------------------------------- */
    { id: "T01", who: "HANA", time: "auto", text: "Lights. On the lower path. A lot of them." },
    { id: "T02", who: "REN", time: "auto", text: "No one knew I'd come here." },
    { id: "T03", who: "AKI", time: "auto", text: "That cord. You can see it from a mile off." },
    { id: "T04", who: "AKI", time: "auto", text: "He didn't send you to kill me, Ren. He sent you to find me." },
    { id: "T05", who: "REN", time: "auto", text: "\u201cAki will let you come close.\u201d" },
    { id: "T06", who: "HANA", time: "auto", text: "I'll ready the boat. Whatever you two are, decide it fast." },
    { id: "T07", who: "AKI", time: "auto", text: "So. What are you, Ren?" },

    // if Ren says "together" and Aki's trust is too low, one of these:
    { id: "X01", who: "AKI", time: "auto", text: "You cut me, Ren. Tonight. I can't face him and watch you too." },
    { id: "X02", who: "AKI", time: "auto", text: "Sticks and fruit, you said. I won't die next to someone who thinks that." },
    { id: "X03", who: "AKI", time: "auto", text: "You drew on a ferrywoman because she said no. What will you do when he says it?" },
    { id: "X04", who: "AKI", time: "auto", text: "You killed a man on his knees. In that hall, you'd make us what he says we are." },
    { id: "X05", who: "AKI", time: "auto", text: "I asked you for one true thing under this tree. You gave me an excuse." },
    { id: "X06", who: "AKI", time: "auto", text: "I believe you mean it. I don't believe you'd hold. Not in front of him." },
    { id: "X10", who: "AKI", time: "auto", text: "So choose something you can actually do. Quickly." },
    // if time runs out:
    { id: "T10", who: "AKI", time: "auto", text: "Ren! They're on the steps!" },

    /* ---------- ENDING: OBEY ---------------------------------------------- */
    { id: "O01", who: "REN", time: "auto", text: "I'm sorry, Aki." },
    { id: "O02", who: "AKI", time: "auto", text: "Don't be sorry. Be sure. One of us should be." },
    // during DUEL 3, before the last stroke:
    { id: "O03", who: "AKI", time: "auto", text: "I'm so tired, Ren." },
    // after it:
    { id: "O04", who: "AKI", time: "auto", text: "You... went low." },
    // the hall again:
    { id: "O10", who: "KURODA", time: "auto", text: "And the paper Aki carried?" },
    { id: "O11", who: "REN", time: "auto", text: "Burned." },
    { id: "O12", who: "KURODA", time: "auto", text: "You read it, of course." },
    { id: "O13", who: "REN", time: "auto", text: "I don't read your letters, my lord." },
    { id: "O14", who: "KURODA", time: "auto", text: "And that is why I love you like a son." },
    { id: "O15", who: "KURODA", time: "auto", text: "You let one of my men run, at Kawabe. I have corrected that for you." },
    { id: "O16", who: "KURODA", time: "auto", text: "There is a ferrywoman at the crossing. Hana, I think. She has been telling stories." },
    { id: "O17", who: "KURODA", time: "auto", text: "She will let you come close." },
    { id: "O18", who: "REN", time: "auto", text: "Yes, my lord." },

    /* ---------- ENDING: ESCAPE -------------------------------------------- */
    { id: "E01", who: "REN", time: "auto", text: "They follow the cord. So let them follow it. Take the paper and go with Hana." },
    { id: "E02", who: "AKI", time: "auto", text: "They'll kill you." },
    { id: "E03", who: "REN", time: "auto", text: "Not quickly." },
    { id: "E04", who: "AKI", time: "auto", text: "We said never for another's sake." },
    { id: "E05", who: "REN", time: "auto", text: "This one's for mine. Go!" },
    // after DUEL 3, months later:
    { id: "E10", who: "CAPTION", time: 3.2, text: "Four months later" },
    { id: "E11", who: "REN", time: "auto", text: "My face is on every signpost from here to the coast. It's a bad likeness." },
    { id: "E12", who: "REN", time: "auto", text: "I move at dusk. I sleep lightly. Nobody gets near my fire without my hearing." },
    { id: "E13", who: "REN", time: "auto", text: "...Almost nobody." },
    { id: "E14", who: "REN", time: "auto", text: "You could have woken me." },
    { id: "E15", who: "REN", time: "auto", text: "Cheat." },

    /* ---------- ENDING: TOGETHER ------------------------------------------ */
    { id: "G01", who: "REN", time: "auto", text: "He gave me a sword. I'd like to return it." },
    { id: "G02", who: "AKI", time: "auto", text: "That is the worst plan you've ever had." },
    { id: "G03", who: "AKI", time: "auto", text: "Help me up." },
    { id: "G04", who: "HANA", time: "auto", text: "No crest, no charge. Get in, the pair of you." },
    // Kuroda's hall:
    { id: "G10", who: "KURODA", time: "auto", text: "Ren. And you've brought Aki home alive. How thoughtful." },
    { id: "G11", who: "AKI", time: "auto", text: "I've brought your letter back, my lord. Your men should hear it." },
    { id: "G12", who: "AKI", time: "auto", text: "\u201cKawabe hid rice from the tax. Burn it. Leave no one to complain.\u201d" },
    { id: "G13", who: "KURODA", time: "auto", text: "A forged seal and a thief's story. Who in this room believes it?" },
    { id: "G14", who: "REN", time: "auto", text: "I do. I delivered it." },
    { id: "G15", who: "KURODA", time: "auto", text: "Six years, and now you find a voice. Very well. Show me you can use the sword as well." },
    // after DUEL 3:
    { id: "G20", who: "KURODA", time: "auto", text: "Finish it, then. That is my sword in your hand." },
    { id: "G21", who: "REN", time: "auto", text: "I know. I'm giving it back." },
    { id: "G22", who: "KURODA", time: "auto", text: "Take them. ...Take them!" },
    // if the masked man was allowed to live:
    { id: "G23a", who: "GUARD", time: "auto", text: "I was at Kawabe. I lit the first roof. Every word of it is true." },
    // if he was killed:
    { id: "G23b", who: "STEWARD", time: "auto", text: "Thirty years I have kept that seal, my lord. It is yours." },
    // the tree again:
    { id: "G30", who: "CAPTION", time: 3.2, text: "The next autumn" },
    { id: "G31", who: "CHILD_A", time: "auto", text: "Dead! You're dead. Lie down." },
    { id: "G32", who: "CHILD_B", time: "auto", text: "You went low! That's cheating!" },
    { id: "G33", who: "AKI", time: "auto", text: "Should we tell them?" },
    { id: "G34", who: "REN", time: "auto", text: "No. It's a good one to find out." }
  ],

  /* ---------- CHOICES ------------------------------------------------------
     seconds = how long the player has. Option ids work like line ids.        */
  choices: [
    { id: "C1", seconds: 10, prompt: "Kuroda waits.", options: [
        { id: "C1_A", text: "Accept the order" },
        { id: "C1_B", text: "Ask why Aki would do it" } ] },
    { id: "C2", seconds: 10, prompt: "She is looking at the crest.", options: [
        { id: "C2_A", text: "Take the crest off" },
        { id: "C2_B", text: "Admit whom you serve" },
        { id: "C2_C", text: "Put a hand on the sword" } ] },
    { id: "C3", seconds: 8, prompt: "He is on his knees.", options: [
        { id: "C3_A", text: "Let him go" },
        { id: "C3_B", text: "Kill him" } ] },
    { id: "C4", seconds: 6, prompt: "Aki is open.", options: [
        { id: "C4_A", text: "Strike" },
        { id: "C4_B", text: "Hold back" },
        { id: "C4_C", text: "Lower the sword" } ] },
    { id: "C5", seconds: 10, prompt: "Do you still have it?", options: [
        { id: "C5_A", text: "Say the promise" },
        { id: "C5_B", text: "\u201cWe were children.\u201d" },
        { id: "C5_C", text: "\u201cIt meant nothing.\u201d" } ] },
    { id: "C6", seconds: 14, prompt: "What are you, Ren?", options: [
        { id: "C6_A", text: "Obey. Draw on Aki" },
        { id: "C6_B", text: "Hold them off. Aki runs" },
        { id: "C6_C", text: "Face Kuroda together" } ] },
    { id: "C6b", seconds: 9, prompt: "They are on the steps.", options: [
        { id: "C6b_A", text: "Obey. Draw on Aki" },
        { id: "C6b_B", text: "Hold them off. Aki runs" } ] },
    { id: "C7", seconds: 12, prompt: "Kuroda waits.", options: [
        { id: "C7_A", text: "Yes, my lord" },
        { id: "C7_B", text: "Yes, my lord" } ] }
  ],

  /* ---------- WORDS ON THE SCREEN ----------------------------------------- */
  interface: {
    title: "The Persimmon Promise",
    begin: "Begin", continue: "Continue", restart: "Start again",
    subtitles: "Subtitles", sound: "Sound", slowDuels: "Slower duels", on: "on", off: "off",
    trustHana: "Hana's trust", trustAki: "Aki's trust",
    hanaWarms: "Hana saw that, and thinks better of you",
    hanaCools: "Hana saw that, and will not forget it",
    akiWarms: "Aki trusts you more", akiCools: "Aki trusts you less",
    hanaSpeaksWell: "Hana's word lifts Aki's trust", hanaSpeaksIll: "Hana's word lowers Aki's trust",
    duelTeach: "Watch where the blade is held. Swipe or press the same way before the ink runs out.",
    high: "High", middle: "Middle", low: "Low",
    duelLost: "Again. Breathe. Watch the blade.",
    endingObey: "Obey", endingObeyText: "The persimmons ripened that year. Nobody picked them.",
    endingEscape: "Escape", endingEscapeText: "Somewhere, someone is reading an order aloud.",
    endingTogether: "Together", endingTogetherText: "Never draw on each other for another's sake.",
    endingsFound: "Endings found", replayChoice: "Return to the choice", backToTitle: "Title"
  }
};
