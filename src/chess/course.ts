// The chess wing course, drawn from Chess Structures: A Grandmaster Guide (Mauricio Flores Rios, Quality Chess 2015).
// Every move puzzle and plan choice was checked with Stockfish 16 before it went in.
// Positions are stored as FEN. Structure skeletons (pawns only) are teaching diagrams, not legal positions.
import type { Act } from '../content/types'

export const CHESS_FAMILIES: Act[] = [
 {
  "id": "cf0",
  "number": 0,
  "title": "The Language of Pawns",
  "source": "Chess Structures, Introduction, plus Coach Ayọ̀’s survival habits",
  "scenes": [
   {
    "id": "c0s1",
    "number": 1,
    "title": "Reading the board",
    "summary": "Files, ranks and the two wings",
    "skeleton": "8/pppppppp/8/8/8/8/PPPPPPPP/8",
    "lessons": [
     {
      "id": "c0s1l1",
      "title": "Every square has a name",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Columns and rows",
        "body": "You already know how the pieces move. This wing teaches you what to do with them.\n\nFirst, a tiny bit of map reading. Columns are called files and carry letters, a to h, from White’s left. Rows are called ranks and carry numbers, 1 to 8, from White’s side.\n\nSo “the d-file” is the column your queen starts on, and “the e-pawn” is the pawn in front of your king. That is all the notation you will need here.",
        "pos": {
         "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
         "marks": "d1 d2 d7 d8 e1:good e2:good"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the square your king starts on.",
        "pos": {
         "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        },
        "answer": [
         "e1"
        ],
        "explain": "The king starts on the e-file. That is why the pawn in front of him is called the e-pawn."
       },
       {
        "type": "c-tap",
        "prompt": "Tap Black’s d-pawn: the pawn in front of Black’s queen.",
        "pos": {
         "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
        },
        "answer": [
         "d7"
        ],
        "explain": "Black’s queen sits on d8, so the pawn in front of her is the d-pawn. Same letter, same column."
       },
       {
        "type": "c-learn",
        "title": "Kingside and queenside",
        "body": "Split the board down the middle. Files e to h are the kingside, where the kings usually castle. Files a to d are the queenside.\n\nGrandmasters talk about plans by side: “attack on the kingside”, “expand on the queenside”. You will too.",
        "pos": {
         "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
         "marks": "e4:good f4:good g4:good h4:good a4 b4 c4 d4"
        }
       },
       {
        "type": "c-choice",
        "prompt": "A pawn on the c-file lives on which side of the board?",
        "options": [
         "The kingside",
         "The queenside",
         "The centre only"
        ],
        "answer": 1,
        "explain": "Files a, b, c and d are the queenside."
       },
       {
        "type": "c-tap",
        "prompt": "White’s first move is the e-pawn, two squares forward. Tap the square it will land on.",
        "pos": {
         "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
         "marks": "e2"
        },
        "answer": [
         "e4"
        ],
        "explain": "Two squares up from e2 is e4: the e-file, fourth rank. You just read your first square name."
       },
       {
        "type": "c-learn",
        "title": "Why pawns decide the plan",
        "body": "Pieces move fast and can always go back. Pawns move slowly and never retreat. So the shape your pawns make, the pawn structure, lasts the whole middlegame.\n\nThe book this wing comes from, Chess Structures by Grandmaster Mauricio Flores Rios, sorts the most common positions in chess by their pawn shape. Recognise the shape and you know the plan. That is how you stop drifting and start winning.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c0s2",
    "number": 2,
    "title": "Pawn words",
    "summary": "Isolated, doubled, backward, passed, chains",
    "skeleton": "8/pp3ppp/4p3/3p4/3P4/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c0s2l1",
      "title": "Pawns with names",
      "exercises": [
       {
        "type": "c-learn",
        "title": "The isolated pawn",
        "body": "A pawn with no friendly pawns on the files beside it is isolated. No pawn can ever protect it, so pieces must.\n\nThe glowing pawn has no partner on the c-file or the e-file.",
        "pos": {
         "fen": "8/pp3ppp/4p3/8/3P4/8/PP3PPP/8 w - - 0 1",
         "marks": "d4"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap White’s isolated pawn.",
        "pos": {
         "fen": "8/pp2pppp/8/8/2PP4/8/P4PPP/8 w - - 0 1"
        },
        "answer": [
         "a2"
        ],
        "explain": "The a-pawn has no pawn on the b-file next to it. Islands of one pawn are isolated."
       },
       {
        "type": "c-tap",
        "prompt": "Tap both of White’s doubled pawns: two pawns stacked on the same file.",
        "pos": {
         "fen": "8/pp3ppp/2p1p3/8/3P4/2P5/P1P2PPP/8 w - - 0 1"
        },
        "answer": [
         "c2",
         "c3"
        ],
        "explain": "Two pawns on one file block each other and cannot guard each other. That is a doubled pawn."
       },
       {
        "type": "c-learn",
        "title": "The passed pawn",
        "body": "A passed pawn has no enemy pawn in front of it, or on the files beside it, all the way to the end of the board. Nothing but pieces can stop it from becoming a queen.\n\nThe book calls central passed pawns one of White’s main weapons in several structures.",
        "pos": {
         "fen": "8/pp3ppp/8/3P4/8/8/PP3PPP/8 w - - 0 1",
         "marks": "d5:good",
         "arrows": "d5d8:good"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the passed pawn.",
        "pos": {
         "fen": "8/1p4pp/p7/4P3/8/8/PP3PPP/8 w - - 0 1"
        },
        "answer": [
         "e5"
        ],
        "explain": "No black pawn stands on the d-, e- or f-files ahead of it. That pawn is passed."
       },
       {
        "type": "c-tap",
        "prompt": "Tap Black’s backward pawn: the one left behind, whose neighbours have advanced past it.",
        "pos": {
         "fen": "8/pp3ppp/3p4/4p3/4P3/8/PPP2PPP/8 w - - 0 1"
        },
        "answer": [
         "d6"
        ],
        "explain": "The pawn on d6 can never be protected by another pawn, and the square in front of it is a hole for White’s pieces. You will meet it again in the Najdorf."
       },
       {
        "type": "c-learn",
        "title": "Pawn chains",
        "body": "Pawns that protect each other in a diagonal line form a chain. The front pawn is the head. The pawn at the back is the base.\n\nThe golden rule from the King’s Indian and French chapters: attack the chain at its base. Topple the base and the whole chain wobbles.",
        "pos": {
         "fen": "8/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/8 w - - 0 1",
         "marks": "d4:bad e5 d5 e6:soft"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the base of White’s chain.",
        "pos": {
         "fen": "8/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/8 w - - 0 1"
        },
        "answer": [
         "d4"
        ],
        "explain": "White’s chain runs d4 to e5. The base is d4, the pawn holding everything up. Black will attack it."
       }
      ]
     }
    ]
   },
   {
    "id": "c0s3",
    "number": 3,
    "title": "Squares that matter",
    "summary": "Outposts, open files, good and bad bishops",
    "skeleton": "8/pp3ppp/3p4/4p3/4P3/8/PPP2PPP/8",
    "lessons": [
     {
      "id": "c0s3l1",
      "title": "Outposts and open files",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Outposts",
        "body": "An outpost is a square in or near the enemy camp that enemy pawns can never attack. A knight placed there is a monster: it cannot be chased away.\n\nHere Black’s pawns have moved past the square in front of the d-pawn. No black pawn can ever hit it.",
        "pos": {
         "fen": "8/pp3ppp/3p4/3Np3/4P3/8/PPP2PPP/8 w - - 0 1",
         "marks": "d5:good"
        }
       },
       {
        "type": "c-tap",
        "prompt": "White’s knight is looking for a home. Tap the outpost square in front of Black’s backward pawn.",
        "pos": {
         "fen": "8/pp3ppp/3p4/4p3/4P3/2N5/PPP2PPP/8 w - - 0 1"
        },
        "answer": [
         "d5"
        ],
        "explain": "Black has no c-pawn or e-pawn left that can ever control that square. In the Sicilian chapters, the whole fight is about it."
       },
       {
        "type": "c-learn",
        "title": "Open and half-open files",
        "body": "A file with no pawns at all is open. Rooks love open files because they can travel all the way into the enemy camp, often to the seventh rank where they eat pawns.\n\nA file with only enemy pawns is half-open for you: your rook can press against that pawn.",
        "pos": {
         "fen": "8/pp3ppp/4p3/8/8/4P3/PP3PPP/2R5 w - - 0 1",
         "marks": "c1:good",
         "arrows": "c1c7:good"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap any square on the open file.",
        "pos": {
         "fen": "8/pp3ppp/4p3/8/3P4/8/PP3PPP/8 w - - 0 1"
        },
        "answer": [
         "c1",
         "c2",
         "c3",
         "c4",
         "c5",
         "c6",
         "c7",
         "c8"
        ],
        "explain": "There are no pawns at all on the c-file. That is the highway for your rooks.",
        "any": true
       },
       {
        "type": "c-learn",
        "title": "Good and bad bishops",
        "body": "Classic rule: a bishop is “bad” when its own pawns sit on its colour and block it, “good” when they don’t.\n\nThe book’s twist: a bad bishop that gets outside its pawn chain can be excellent, and a good-looking bishop can be useless. Judge the bishop by what it can actually hit.",
        "pos": {
         "fen": "8/pp3ppp/4p3/3pP3/3P4/8/PP3PPP/2B2B2 w - - 0 1",
         "marks": "c1:bad f1:good"
        }
       },
       {
        "type": "c-choice",
        "prompt": "White’s pawns stand on dark squares. Which White bishop is classically “bad”?",
        "options": [
         "The light-squared bishop",
         "The dark-squared bishop",
         "Neither"
        ],
        "answer": 1,
        "explain": "Pawns on dark squares block the bishop that runs on dark squares. Keep it outside the chain or trade it."
       }
      ]
     }
    ]
   },
   {
    "id": "c0s4",
    "number": 4,
    "title": "Breaks and plans",
    "summary": "Pawn breaks, majorities and the minority attack",
    "skeleton": "8/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/8",
    "lessons": [
     {
      "id": "c0s4l1",
      "title": "How grandmasters choose a plan",
      "exercises": [
       {
        "type": "c-learn",
        "title": "The pawn break",
        "body": "A pawn break is a pawn move that hits an enemy pawn to open lines. Almost every plan in the book begins with one: “break in the centre with d4-d5”, “undermine with ...c5”.\n\nBefore you move, ask: which pawn break does this structure want?",
        "pos": {
         "fen": "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
         "marks": "d4:bad",
         "arrows": "c7c5:good"
        }
       },
       {
        "type": "c-choice",
        "prompt": "Black to move. White’s pawn chain points at your kingside. Which move hits the base of the chain?",
        "options": [
         "c-pawn strikes at d4",
         "f-pawn strikes at e5",
         "Push the h-pawn"
        ],
        "answer": 0,
        "explain": "The c-pawn strikes at d4, the base of White’s chain. Hitting the head with the f-pawn this early just weakens your king. This is the most important idea in the French structures, and it works in your games tonight.",
        "pos": {
         "fen": "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
         "flip": true
        },
        "optionArrows": [
         "c7c5",
         "f7f6",
         "h7h5"
        ]
       },
       {
        "type": "c-learn",
        "title": "Play where your pawns point",
        "body": "Your pawn chain points like an arrow toward one side of the board. That side is where you have more space, so that is where you attack.\n\nIn the King’s Indian, White’s chain points to the queenside and Black’s to the kingside. Both sides race.",
        "pos": {
         "fen": "8/ppp2ppp/3p4/3Pp3/2P1P3/8/PP3PPP/8 w - - 0 1",
         "arrows": "c4c5:good f7f5:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "Majorities and the minority attack",
        "body": "Count pawns on each wing. Where you have more, you have a majority, and pushing it can make a passed pawn.\n\nA minority attack is the opposite: you push fewer pawns against more, not to queen but to leave the opponent with a weak pawn. The Carlsbad chapter is built on it.",
        "pos": {
         "fen": "8/pp3ppp/2p5/3p4/1P1P4/4P3/P4PPP/8 w - - 0 1",
         "arrows": "b4b5:good"
        }
       },
       {
        "type": "match",
        "prompt": "Match each idea to its meaning",
        "pairs": [
         [
          "Pawn break",
          "A pawn hits a pawn to open lines"
         ],
         [
          "Outpost",
          "A square no enemy pawn can attack"
         ],
         [
          "Minority attack",
          "Fewer pawns attack more to create a weakness"
         ],
         [
          "Base of the chain",
          "The back pawn holding the chain up"
         ]
        ]
       }
      ]
     }
    ]
   },
   {
    "id": "c0s5",
    "number": 5,
    "title": "The blunder check",
    "summary": "Coach Ayọ̀’s habit for players under 1200",
    "skeleton": "8/8/8/8/8/8/8/8",
    "lessons": [
     {
      "id": "c0s5l1",
      "title": "Never leave a piece hanging",
      "exercises": [
       {
        "type": "c-learn",
        "title": "An honest word",
        "body": "Structures win games between equal players. But in most club games, points are lost to a piece left hanging, not to the wrong plan.\n\nThis lesson is not from the book. It is the habit that climbs ratings fastest. Before every move, three questions:\n1. What did their last move attack?\n2. Can anything be captured, by me or by them?\n3. What does the piece I am moving stop guarding?",
        "character": "ayo"
       },
       {
        "type": "c-move",
        "prompt": "Black just put the bishop next to your pawn. Is it free? Take it if it is.",
        "pos": {
         "fen": "rn1qkbnr/ppp2ppp/3p4/4p3/4P1b1/5N1P/PPPP1PP1/RNBQKB1R w KQkq - 1 4"
        },
        "solution": [
         "hxg4"
        ],
        "explain": "Free bishop. The h-pawn was already guarding that square. Always check what your pawns attack, not just your pieces."
       },
       {
        "type": "c-move",
        "prompt": "Black’s knight now attacks your knight. Save it, and win something if you can.",
        "pos": {
         "fen": "r1bqkb1r/pppp1ppp/2n2n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R w KQkq - 1 4"
        },
        "solution": [
         "Nxc6"
        ],
        "explain": "Take the knight first. After Black takes back you are simply a clean pawn up. Leaving your knight where it was would have thrown that away."
       },
       {
        "type": "c-move",
        "prompt": "Your queen is attacked by the knight. Find the safe square that keeps your queen active.",
        "pos": {
         "fen": "rnbq1rk1/pppp1ppp/4p3/8/2PPn3/P1Q5/1P2PPPP/R1B1KBNR w KQ - 1 7"
        },
        "solution": [
         "Qc2"
        ],
        "explain": "Question one: what did their last move attack? The queen. Move it first, think about plans second."
       },
       {
        "type": "c-choice",
        "prompt": "White grabbed a pawn and left the knight on the square in front of your d-pawn. Which move is the real deal?",
        "options": [
         "Take the knight, even though it unpins your queen",
         "Kick the bishop",
         "Attack the knight with a pawn"
        ],
        "answer": 0,
        "explain": "If White takes your queen, the bishop check wins White’s queen back and you end up a piece ahead. Checking what the opponent can really do saves games and wins pieces.",
        "pos": {
         "fen": "r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6",
         "flip": true
        },
        "optionArrows": [
         "f6d5",
         "h7h6",
         "c7c6"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Black’s knight jumped forward. Which move is safe?",
        "options": [
         "Grab the free-looking pawn",
         "Trade the knight off",
         "Attack the weak pawn next to the king"
        ],
        "answer": 1,
        "explain": "Grabbing the pawn walks into a queen attack on your knight and your g-pawn at the same time. When something looks free, ask what it costs.",
        "pos": {
         "fen": "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4"
        },
        "optionArrows": [
         "f3e5",
         "f3d4",
         "f3g5"
        ]
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "cf1",
  "number": 1,
  "title": "d4 meets d5",
  "source": "Chess Structures, Chapters 1 to 7",
  "scenes": [
   {
    "id": "c1s1",
    "number": 1,
    "title": "The Isolani",
    "summary": "One lonely pawn in the centre",
    "skeleton": "8/pp3ppp/4p3/8/3P4/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c1s1l1",
      "title": "Meet the isolani",
      "exercises": [
       {
        "type": "c-learn",
        "title": "A lonely queen’s pawn",
        "body": "The isolated queen’s pawn, or isolani, is a d-pawn with no pawns beside it. It comes from many openings: the Caro-Kann, the Queen’s Gambit, the Sicilian, the French.\n\nThe book’s big rule: the side with the isolani is better in the middlegame and worse in the endgame. So the isolani side attacks. The other side trades pieces.",
        "pos": {
         "fen": "8/pp3ppp/4p3/314/3P4/8/PP3PPP/8 w - - 0 1",
         "marks": "d4 d5:bad"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap White’s isolated pawn.",
        "pos": {
         "fen": "r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - - 5 10"
        },
        "answer": [
         "d4"
        ],
        "explain": "No White pawn stands on the c- or e-files. The d4-pawn must be guarded by pieces forever."
       },
       {
        "type": "c-learn",
        "title": "White’s plans: attack",
        "body": "1. Kingside attack: knight jumps to e5, bishop and queen line up at the black king, rooks swing over.\n2. The break: push the d-pawn forward, trade it off and open lines while White’s pieces are more active.\n\nThe isolani gives White space and two great squares for the knights: e5 and c5.",
        "pos": {
         "fen": "r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - - 5 10",
         "arrows": "f3e5 d4d5:good d3h7:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans: blockade and trade",
        "body": "1. Put a knight on the square right in front of the isolani. It stops the pawn and nothing can chase it.\n2. Trade pieces, especially White’s light-squared bishop, the attacker. Every trade brings Black closer to a winning endgame against the weak pawn.",
        "pos": {
         "fen": "r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - - 5 10",
         "marks": "d5:good",
         "arrows": "c6b4:good b4d3:good",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "White just took on d5. Black can take back with the e-pawn or the knight. Which keeps the isolani and blockades it?",
        "options": [
         "The e-pawn",
         "The knight"
        ],
        "answer": 1,
        "explain": "Knight takes keeps White’s pawn isolated and parks a blockader in front of it. Pawn takes makes the structure symmetrical. Both are playable, but only the knight gives you an isolani to play against.",
        "pos": {
         "fen": "rnbqk2r/pp2bppp/4pn2/3P4/3P4/2N2N2/PP3PPP/R1BQKB1R b KQkq - 0 7",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "Black to move. Pick the move that fits Black’s plan.",
        "options": [
         "Bishop eyes the isolani",
         "Push the pawn in front of my king",
         "Knight leaves the blockade square"
        ],
        "answer": 0,
        "explain": "The bishop joins the pressure on d4 while the knight keeps the blockade. Never abandon the blockade square, and never weaken your own king against the isolani side: that is exactly what White wants.",
        "pos": {
         "fen": "r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - - 5 10",
         "flip": true
        },
        "optionArrows": [
         "e7f6",
         "g7g5",
         "d5b6"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Queens come off and most minor pieces get traded. Who is happier?",
        "options": [
         "White, with the isolani",
         "Black, against it"
        ],
        "answer": 1,
        "explain": "In an endgame the isolani cannot attack anything. It is just a weak pawn waiting to be collected. Trades favour the side playing against it."
       }
      ]
     },
     {
      "id": "c1s1l2",
      "title": "Play the isolani like a grandmaster",
      "exercises": [
       {
        "type": "c-move",
        "prompt": "White to move. Black just pushed a queenside pawn and left the centre unguarded. Break!",
        "pos": {
         "fen": "r1bq1rk1/4bppp/p1n1pn2/1p6/3P4/P1N2N2/BP3PPP/R1BQR1K1 w - - 0 13"
        },
        "solution": [
         "d5"
        ],
        "explain": "From Zvjaginsev against Vasquez, 2013: the isolani steps forward, trades itself off and opens lines while Black’s pieces are not ready. The book calls the earlier pawn push a very serious mistake for exactly this reason."
       },
       {
        "type": "c-choice",
        "prompt": "White to move. Choose the attacking plan.",
        "options": [
         "Knight to the e5 outpost",
         "Push the b-pawn",
         "Trade off the bishop for the blockading knight"
        ],
        "answer": 0,
        "explain": "The e5 square is the isolani’s gift: no black pawn can ever chase a knight from there. From e5 it eyes f7 and helps the kingside attack.",
        "pos": {
         "fen": "r1bq1rk1/pp2nppp/4pb2/3n4/3PB3/2N2N2/PP3PPP/R1BQR1K1 w - - 8 12"
        },
        "optionArrows": [
         "f3e5",
         "b2b4",
         "e4d5"
        ]
       },
       {
        "type": "c-move",
        "prompt": "Black to move. White’s light-squared bishop is the attacker. Start the plan to trade it off.",
        "pos": {
         "fen": "r2q1rk1/1p1bbppp/p1n1pn2/6B1/3P4/1BN2N2/PP1Q1PPP/3R1RK1 b - - 6 12"
        },
        "solution": [
         "Na5"
        ],
        "explain": "The knight heads for b3 to swap off White’s best attacking piece. This is Black’s Plan 1 in the book. The game Bacrot against Edouard shows how dangerous that bishop is when Black lets it live."
       },
       {
        "type": "c-choice",
        "prompt": "The book’s rule for judging an isolani position. What does the isolani side most need to keep?",
        "options": [
         "Its light-squared bishop",
         "Its rooks",
         "Its a-pawn"
        ],
        "answer": 0,
        "explain": "With the good bishop the isolani side keeps attacking chances even after trades. Without it, the book shows that counterplay dries up, even in the middlegame."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "Isolani side: attack, keep the light-squared bishop, look for the d-pawn break.\nOther side: blockade the square in front, trade pieces, aim for the endgame.\nWhen the isolani has reached the fifth rank, it cramps everything: the book shows it is very hard to play against.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c1s2",
    "number": 2,
    "title": "Hanging Pawns",
    "summary": "Two proud pawns side by side",
    "skeleton": "8/pp3ppp/4p3/8/2PP4/8/P4PPP/8",
    "lessons": [
     {
      "id": "c1s2l1",
      "title": "Meet the hanging pawns",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Strong or weak?",
        "body": "Hanging pawns are two pawns side by side on the c- and d-files with no pawns on the files next to them. They usually grow out of an isolani position.\n\nThey control lots of centre squares and give space for an attack. But if they get blocked by enemy pieces, they become a big weakness.",
        "pos": {
         "fen": "8/pp3ppp/4p3/8/2PP4/8/P4PPP/8 w - - 0 1",
         "marks": "c4 d4"
        }
       },
       {
        "type": "c-move",
        "prompt": "White to move. Push the c-pawn and create hanging pawns.",
        "pos": {
         "fen": "r2qr1k1/p2n1ppp/1pb1pn2/8/3P4/BQP2N2/P3BPPP/R4RK1 w - - 7 15"
        },
        "solution": [
         "c4"
        ],
        "explain": "From Mecking against Mareco, 2011. White’s pawns now control the centre and the bishops are free. The book calls this a nice version for White because of the pair of bishops."
       },
       {
        "type": "c-tap",
        "prompt": "Tap both of White’s hanging pawns.",
        "pos": {
         "fen": "r3r1k1/p1qn1ppp/1pb1pn2/8/2PP4/BQ3N2/P3BPPP/R4RK1 w - - 1 16"
        },
        "answer": [
         "c4",
         "d4"
        ],
        "explain": "Side by side, no pawns on the b- or e-files: those are hanging pawns."
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Kingside attack: knight to e5, queen and bishop aimed at the king, a rook lift through the third rank.\n2. Break in the centre with the d-pawn, opening lines or making a passed pawn.",
        "pos": {
         "fen": "r3r1k1/p1qn1ppp/1pb1pn2/8/2PP4/BQ3N2/P3BPPP/R4RK1 w - - 1 16",
         "arrows": "f3e5 d4d5:good"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Trade pieces to blunt the attack.\n2. Pressure the pawns and block them if possible.\n3. Break them with the b-pawn or the e-pawn. If one pawn is forced forward, the other becomes isolated under bad circumstances.",
        "pos": {
         "fen": "r3r1k1/p1qn1ppp/1pb1pn2/8/2PP4/BQ3N2/P3BPPP/R4RK1 w - - 1 16",
         "arrows": "e6e5:good b6b5:good",
         "flip": true
        }
       },
       {
        "type": "match",
        "prompt": "Match the plan to the side",
        "pairs": [
         [
          "Knight to e5 and attack",
          "Hanging-pawn side"
         ],
         [
          "Block the pawns with pieces",
          "The other side"
         ],
         [
          "Push the d-pawn forward",
          "Hanging-pawn side"
         ],
         [
          "Trade pieces",
          "The other side"
         ]
        ]
       }
      ]
     },
     {
      "id": "c1s2l2",
      "title": "Break through the centre",
      "exercises": [
       {
        "type": "c-move",
        "prompt": "White to move. Black hit the centre with the e-pawn. Answer with the thematic push.",
        "pos": {
         "fen": "r3r1k1/p1qn1ppp/1pb2n2/4p3/2PP4/BQ3N2/P3BPPP/R3R1K1 w - - 0 17"
        },
        "solution": [
         "d5"
        ],
        "explain": "The book analyses exactly this: when Black plays this break, White simply pushes past it. The d-pawn becomes a protected passed pawn and White’s pieces are very active."
       },
       {
        "type": "c-choice",
        "prompt": "Black has blocked both hanging pawns with pieces on the squares in front of them. Now the pawns are…",
        "options": [
         "Still strong",
         "A serious weakness",
         "Irrelevant"
        ],
        "answer": 1,
        "explain": "The book is clear: blocked hanging pawns become a crucial weakness that can lose the game."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "Hanging pawns side: keep them mobile, attack, push at the right moment.\nOther side: block them, pressure them, and break them with a pawn when the moment comes.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c1s3",
    "number": 3,
    "title": "Caro-Kann Formation",
    "summary": "White’s d-pawn against Black’s c6 and e6",
    "skeleton": "8/pp3ppp/2p1p3/8/3P4/8/PPP2PPP/8",
    "lessons": [
     {
      "id": "c1s3l1",
      "title": "Meet the Caro-Kann formation",
      "exercises": [
       {
        "type": "c-learn",
        "title": "More space for White",
        "body": "After the e-pawns are traded, White keeps a pawn on d4 and Black has pawns on c6 and e6. White has more space and better central control, so Black’s pieces feel cramped.\n\nBlack’s job is to change the structure with a pawn break.",
        "pos": {
         "fen": "8/pp3ppp/2p1p3/8/3P4/8/PPP2PPP/8 w - - 0 1",
         "marks": "e5:good c5:good"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the outpost square for White’s knight in the centre.",
        "pos": {
         "fen": "r2qk2r/pp1nbpp1/2p1pn1p/7P/3P4/3Q1NN1/PPPB1PP1/2KR3R w kq - 4 13"
        },
        "answer": [
         "e5"
        ],
        "explain": "No black pawn can ever attack e5 once the d-pawn is gone from d6 and the f-pawn stays back. A knight there supports an attack."
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Kingside attack: knight on e5, queen and bishop aimed at the h7 pawn.\n2. Gain space with the c- and h-pawns.\n3. Push the c-pawn to c5 to stop Black’s freeing break and grab the d6 square.",
        "pos": {
         "fen": "r2qk2r/pp1nbpp1/2p1pn1p/7P/3P4/3Q1NN1/PPPB1PP1/2KR3R w kq - 4 13",
         "arrows": "f3e5 h5h6:bad c2c4"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Break with the c-pawn. This is the most likely to work and gives roughly equal chances.\n2. Break with the e-pawn, harder because White controls that square.\n3. Challenge the centre with the b-pawn after White plays c4.",
        "pos": {
         "fen": "r2qk2r/pp1nbpp1/2p1pn1p/7P/3P4/3Q1NN1/PPPB1PP1/2KR3R w kq - 4 13",
         "arrows": "c6c5:good e6e5",
         "flip": true
        }
       },
       {
        "type": "c-move",
        "prompt": "Black to move. Free your position with the most reliable break.",
        "pos": {
         "fen": "r2qr1k1/1b1n2bp/ppp1p1p1/5p2/2PP4/1P1B1N1P/PBQ2PP1/R2R2K1 b - - 1 16"
        },
        "solution": [
         "c5"
        ],
        "explain": "From Holt against Kamsky, 2013. The c-pawn break is Black’s Plan 1, the one most likely to succeed. Black then went on to attack White’s king."
       },
       {
        "type": "match",
        "prompt": "Match the idea",
        "pairs": [
         [
          "Knight on e5",
          "White’s attack"
         ],
         [
          "c-pawn break",
          "Black’s freedom"
         ],
         [
          "c-pawn to c5",
          "White blocks the break"
         ],
         [
          "Cramped pieces",
          "Black’s problem"
         ]
        ]
       }
      ]
     },
     {
      "id": "c1s3l2",
      "title": "Play the Caro-Kann formation",
      "exercises": [
       {
        "type": "c-move",
        "prompt": "Black to move. Before the break, Black grabs kingside space with a pawn that also kicks White’s bishop. Find it.",
        "pos": {
         "fen": "r2qr1k1/1b1n1pbp/ppp1p1p1/8/2PPB3/1P3N1P/PBQ2PP1/R2R2K1 b - - 0 15",
         "flip": true
        },
        "solution": [
         "f5"
        ],
        "explain": "The book marks this with an exclamation mark. The f-pawn gains time on White’s bishop and prepares the c-pawn break next move."
       },
       {
        "type": "c-move",
        "prompt": "White to move. The knight on f6 is attacking your queen. Move her somewhere she keeps eyeing that knight, the black king’s main guard.",
        "pos": {
         "fen": "r1b1k2r/ppq2pp1/2pbpn1p/8/3PQ3/3B1N2/PPP2PPP/R1B2RK1 w kq - 3 12"
        },
        "solution": [
         "Qh4"
        ],
        "explain": "From Akopian against Shimanov, 2012: the queen moves toward the black king, creating mating chances. This is White’s Plan 1 in action."
       },
       {
        "type": "c-choice",
        "prompt": "White pushes the c-pawn all the way to c5. What does it achieve?",
        "options": [
         "It stops Black’s c-pawn break and takes the d6 square",
         "It opens the c-file for Black",
         "It wins a pawn"
        ],
        "answer": 0,
        "explain": "The book’s Plan 3. Black’s best freeing move is gone and a White piece can later land on d6."
       }
      ]
     }
    ]
   },
   {
    "id": "c1s4",
    "number": 4,
    "title": "Slav Formation",
    "summary": "Black takes on c4 and White keeps the centre",
    "skeleton": "8/pp3ppp/2p1p3/8/3P4/4P3/PP3PPP/8",
    "lessons": [
     {
      "id": "c1s4l1",
      "title": "Meet the Slav formation",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Cousin of the Caro-Kann",
        "body": "When Black captures on c4 in the Queen’s Gambit, White keeps the d-pawn and the e-pawn. Again White has better central control and more space, and again Black must break free.",
        "pos": {
         "fen": "8/pp3ppp/2p1p3/8/3P4/4P3/PP3PPP/8 w - - 0 1"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Kingside attack, often with the h-pawn rolling forward.\n2. Knights on the strong squares e5 and c5.\n3. Push the e-pawn to e5 to fix the centre and grab d6.\n4. A queenside minority attack with the b-pawn.",
        "pos": {
         "fen": "r2q1rk1/pp1n1ppp/2p1pn2/7b/Pb1PP3/2NB1N2/1P2QPPP/R1B2RK1 w - - 3 12",
         "arrows": "e4e5:good f3e5 b2b4"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Break with the c-pawn.\n2. Break with the e-pawn: the book says this one is more likely to succeed, because White can often stop the c-pawn break with a rook on the c-file.\n3. Disrupt the centre with the f-pawn.",
        "pos": {
         "fen": "r1bq1rk1/pp1n1ppp/2pbpn2/8/2BP4/2N1PN2/PPQ2PPP/R1B2RK1 b - - 0 9",
         "arrows": "e6e5:good c6c5",
         "flip": true
        }
       },
       {
        "type": "c-move",
        "prompt": "Black to move. White just pushed the e-pawn. Strike back at the centre with the c-pawn.",
        "pos": {
         "fen": "r2qkb1r/1b1n1ppp/p1p1pn2/1p6/3PP3/2NB1N2/PP3PPP/R1BQ1RK1 b kq - 0 10"
        },
        "solution": [
         "c5"
        ],
        "explain": "This is the classic freeing break. Black challenges d4 before White can build a big centre and space advantage."
       },
       {
        "type": "c-choice",
        "prompt": "Black to move. Pick the freeing plan.",
        "options": [
         "Break in the centre with the e-pawn",
         "Throw the g-pawn forward",
         "Knight hits the bishop"
        ],
        "answer": 0,
        "explain": "The e-pawn break frees Black’s bishop and challenges White’s centre. The book says this break is the one most likely to work in the Slav formation.",
        "pos": {
         "fen": "r1bq1rk1/pp1n1ppp/2pbpn2/8/2BP4/2N1PN2/PPQ2PPP/R1B2RK1 b - - 0 9",
         "flip": true
        },
        "optionArrows": [
         "e6e5",
         "g7g5",
         "d7b6"
        ]
       }
      ]
     },
     {
      "id": "c1s4l2",
      "title": "Play the Slav formation",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "White to move. Choose the move that fixes the centre and gains space.",
        "options": [
         "e-pawn forward",
         "d-pawn forward",
         "g-pawn forward"
        ],
        "answer": 0,
        "explain": "White’s Plan 3: the e-pawn advance kicks the knight, fixes Black’s centre and gives White’s pieces the d6 square and a kingside attack. Notice the difference from the Caro-Kann, where the c-pawn did this job.",
        "pos": {
         "fen": "r2q1rk1/pp1n1ppp/2p1pn2/7b/Pb1PP3/2NB1N2/1P2QPPP/R1B2RK1 w - - 3 12"
        },
        "optionArrows": [
         "e4e5",
         "d4d5",
         "g2g4"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Why is the plan of putting pressure on White’s d-pawn rarely enough for Black?",
        "options": [
         "White can usually defend it easily",
         "Black has no pieces",
         "It is illegal"
        ],
        "answer": 0,
        "explain": "The book notes Black’s pressure plan rarely works: White defends the pawn or avoids pushing the e-pawn too early. Pawn breaks are the real way out."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "Slav and Caro-Kann formations: White has more space, Black must break with a pawn. In the Slav formation the e-pawn break is the most reliable, in the Caro-Kann the c-pawn break.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c1s5",
    "number": 5,
    "title": "The Carlsbad",
    "summary": "Home of the minority attack",
    "skeleton": "8/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/8",
    "lessons": [
     {
      "id": "c1s5l1",
      "title": "Meet the Carlsbad",
      "exercises": [
       {
        "type": "c-learn",
        "title": "A famous structure",
        "body": "The Carlsbad comes from the Queen’s Gambit Exchange. White has pawns on d4 and e3, Black on d5 and c6.\n\nWhite has two pawns on the queenside against Black’s three. Instead of a passed pawn, White uses them as battering rams: the minority attack.",
        "pos": {
         "fen": "8/pp3ppp/2p5/3p4/3P4/4P3/PP3PPP/8 w - - 0 1",
         "arrows": "b2b5:good"
        }
       },
       {
        "type": "c-tap",
        "prompt": "White’s b-pawn will march to b5. Tap the black pawn it is trying to weaken.",
        "pos": {
         "fen": "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 w - - 11 12"
        },
        "answer": [
         "c6"
        ],
        "explain": "After the b-pawn arrives and captures, Black is left with a weak c-pawn or a weak d-pawn. That is the whole point of the minority attack."
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Minority attack: b-pawn to b4 and b5 to create a queenside weakness.\n2. Or push the f-pawn and e-pawn to grab the centre.\nUsually only one of these works, depending on where the pieces stand.",
        "pos": {
         "fen": "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 w - - 11 12",
         "arrows": "b2b4:good b4b5:good f2f3 e3e4"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Knight to e4 and a kingside attack.\n2. Push the b- and c-pawns to change the structure into hanging pawns or an isolani.\n3. After White plays b4, answer with the b-pawn to get a knight outpost on c4.",
        "pos": {
         "fen": "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 w - - 11 12",
         "arrows": "f6e4:good",
         "flip": true
        }
       },
       {
        "type": "c-move",
        "prompt": "Black to move. White just traded on d5 with the dark-squared bishop stuck behind its pawns. Take back and enter a good Carlsbad.",
        "pos": {
         "fen": "r1bq1rk1/pp1n1ppp/2pbpn2/3P4/3P4/2N1PN2/PPQB1PPP/R3KB1R b KQ - 0 8",
         "flip": true
        },
        "solution": [
         "exd5"
        ],
        "explain": "From Getz against Agdestein, 2013. The book’s lesson: a Carlsbad with White’s dark bishop inside the pawn chain is bad for White. Black will take over the e4 square and attack."
       },
       {
        "type": "match",
        "prompt": "Match the idea",
        "pairs": [
         [
          "Minority attack",
          "b-pawn marches to b5"
         ],
         [
          "Knight on e4",
          "Black’s attacking post"
         ],
         [
          "Bishop inside the chain",
          "Bad news for White"
         ],
         [
          "Weak c-pawn",
          "The minority attack’s target"
         ]
        ]
       }
      ]
     },
     {
      "id": "c1s5l2",
      "title": "Run the minority attack",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "White to move. Start the main plan of the Carlsbad.",
        "options": [
         "Start the minority attack",
         "Throw the g-pawn at the king",
         "Open the centre at once"
        ],
        "answer": 0,
        "explain": "The b-pawn heads for b5. White’s rook is already behind it on the b-file. This is the most famous plan in the whole structure.",
        "pos": {
         "fen": "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 w - - 11 12"
        },
        "optionArrows": [
         "b2b4",
         "g2g4",
         "e3e4"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Black to move. White prepared the e-pawn push. Choose Black’s best plan.",
        "options": [
         "Knight jumps to e4",
         "Queen to b6",
         "Push the h-pawn"
        ],
        "answer": 0,
        "explain": "The book’s example of Black neutralising White’s e-pawn plan starts by fighting for the e4 square. A knight there is Black’s best piece in the Carlsbad.",
        "pos": {
         "fen": "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPP2/PP1QN1PP/R4RK1 b - - 2 11",
         "flip": true
        },
        "optionArrows": [
         "f6e4",
         "d8b6",
         "h7h5"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Black has set up the queenside pawns on a7, b6 and c7 instead of a6, b7 and c6. What changes?",
        "options": [
         "The minority attack is less effective and White must find another target",
         "Nothing at all",
         "Black must resign"
        ],
        "answer": 0,
        "explain": "The book’s fourth game: with a different queenside setup the minority attack has no simple target. Always look at the pawns before choosing the plan."
       }
      ]
     }
    ]
   },
   {
    "id": "c1s6",
    "number": 6,
    "title": "Stonewall",
    "summary": "Black’s pawns lock the centre",
    "skeleton": "8/ppp3pp/4p3/3p1p2/3P4/8/PPP1PPPP/8",
    "lessons": [
     {
      "id": "c1s6l1",
      "title": "Meet the Stonewall",
      "exercises": [
       {
        "type": "c-learn",
        "title": "A wall with a hole",
        "body": "In the Stonewall, Black’s pawns stand on d5, e6 and f5 like bricks. It looks solid and lets Black attack on the kingside.\n\nThe price is a hole on e5 that no black pawn can ever guard, and a light-squared bishop stuck behind the wall.",
        "pos": {
         "fen": "8/ppp3pp/4p3/3p1p2/3P4/8/PPP1PPPP/8 w - - 0 1",
         "marks": "e5:bad"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the hole in Black’s camp that White wants for a knight.",
        "pos": {
         "fen": "rnbqk2r/pp4pp/2pbpn2/3p1p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1 w kq - 0 7"
        },
        "answer": [
         "e5"
        ],
        "explain": "With Black’s d- and f-pawns advanced, nothing can ever attack e5 with a pawn."
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Take e5 and put a knight there.\n2. Trade dark-squared bishops to make Black’s dark squares even weaker.\n3. Expand on the queenside or open the c-file and invade.",
        "pos": {
         "fen": "rnbqk2r/pp4pp/2pbpn2/3p1p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1 w kq - 0 7",
         "arrows": "f3e5:good c1f4"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Kingside attack, but keep fighting for e5.\n2. Improve the bad bishop, often via d7 and e8 to h5, or via b6 and a6.\n3. Create central tension with the b-pawn and c-pawn.\nThe book warns: never mix Plan 1 with Plan 3. Opening the centre kills the attack.",
        "pos": {
         "fen": "rnb2rk1/pp2q1pp/2pbpn2/3p1p2/2PP4/1P3NP1/PB1NPPBP/R2Q1RK1 b - - 4 9",
         "arrows": "c8d7 d7e8 e8h5",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "White to move. Pick the move that follows White’s plan.",
        "options": [
         "Knight into the hole",
         "Push the h-pawn",
         "Open the centre at once"
        ],
        "answer": 0,
        "explain": "The book’s Plan 1. Once White owns e5, most of Black’s attacking attempts fail.",
        "pos": {
         "fen": "rnbqk2r/pp4pp/2pbpn2/3p1p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1 w kq - 0 7"
        },
        "optionArrows": [
         "f3e5",
         "h2h4",
         "e2e4"
        ]
       }
      ]
     },
     {
      "id": "c1s6l2",
      "title": "Play the Stonewall",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "Black to move. Your light-squared bishop is stuck. Choose the move that starts freeing it.",
        "options": [
         "b-pawn up, bishop to a6 next",
         "Throw the g-pawn forward",
         "Break in the centre"
        ],
        "answer": 0,
        "explain": "With the b-pawn on b6 the bishop can come to b7 or a6 and trade itself for White’s good bishop. The book lists this as Black’s Plan 2.",
        "pos": {
         "fen": "rnb2rk1/pp2q1pp/2pbpn2/3p1p2/2PP4/1P3NP1/PB1NPPBP/R2Q1RK1 b - - 4 9",
         "flip": true
        },
        "optionArrows": [
         "b7b6",
         "g7g5",
         "e6e5"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Black plays the c-pawn break and also starts a kingside pawn attack. What does the book say?",
        "options": [
         "Great idea, do both",
         "Do not combine them: opening the centre makes the attack fail",
         "It does not matter"
        ],
        "answer": 1,
        "explain": "The Stonewall is a solid centre that makes a flank attack possible. Break the centre and the attack loses its base."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "White: own e5, trade dark-squared bishops, play on the queenside.\nBlack: attack on the kingside while still fighting for e5, and free the bad bishop. The book shows the Stonewall is a sound system, not a positional mistake.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c1s7",
    "number": 7,
    "title": "Grünfeld Centre",
    "summary": "White’s big centre against Black’s queenside majority",
    "skeleton": "8/pp2pppp/8/2p5/3PP3/2P5/P4PPP/8",
    "lessons": [
     {
      "id": "c1s7l1",
      "title": "Meet the Grünfeld centre",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Centre versus wing",
        "body": "White builds a big pawn centre. Black hits it with the c-pawn. Usually pawns get traded on d4 and the c-file opens.\n\nThen White has more pawns in the centre and Black has more on the queenside. The book’s key fact: whoever controls the open c-file usually wins the fight.",
        "pos": {
         "fen": "8/pp2pppp/8/2p5/3PP3/2P5/P4PPP/8 w - - 0 1",
         "arrows": "d4d5:good c5c4"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Push the d-pawn to make a central passed pawn and gain space.\n2. Kingside attack with the h-pawn and the e-pawn push, aiming at the f6 square near Black’s king.",
        "pos": {
         "fen": "r2q1rk1/pp2ppbp/4b1p1/n7/3PP3/3BBP2/P3N1PP/R2Q1RK1 w - - 3 14",
         "arrows": "d4d5:good e4e5"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Create a queenside passed pawn once pieces are traded.\n2. Pressure the centre: rook on the d-file, tactics against White’s pawns.",
        "pos": {
         "fen": "r2q1rk1/pp2ppbp/4b1p1/n7/3PP3/3BBP2/P3N1PP/R2Q1RK1 w - - 3 14",
         "arrows": "a7a5 b7b5",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "Many pieces have been traded. Who usually benefits?",
        "options": [
         "White, with the centre",
         "Black, with the queenside majority"
        ],
        "answer": 1,
        "explain": "Black’s queenside majority can create a far-away passed pawn, which is deadly in an endgame. White wants to keep pieces on and attack."
       },
       {
        "type": "c-choice",
        "prompt": "White to move. Choose the move that fights for the key file.",
        "options": [
         "Rook to the open c-file",
         "Push the a-pawn",
         "Throw the g-pawn forward"
        ],
        "answer": 0,
        "explain": "In this structure the open file is not just important, the book calls it essential. With the c-file, White can push the d-pawn and stop Black’s counterplay.",
        "pos": {
         "fen": "r2q1rk1/pp2ppbp/4b1p1/n7/3PP3/3BBP2/P3N1PP/R2Q1RK1 w - - 3 14"
        },
        "optionArrows": [
         "a1c1",
         "a2a4",
         "g2g4"
        ]
       }
      ]
     },
     {
      "id": "c1s7l2",
      "title": "Play the Grünfeld centre",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "White to move. Which move follows White’s Plan 1?",
        "options": [
         "d-pawn forward, kicking the bishop",
         "g-pawn forward",
         "Queen steps aside"
        ],
        "answer": 0,
        "explain": "White’s Plan 1. The d-pawn gains space with tempo and becomes a dangerous passed pawn. This is the main line of theory in exactly this position.",
        "pos": {
         "fen": "r2q1rk1/pp2ppbp/4b1p1/n7/3PP3/3BBP2/P3N1PP/R2Q1RK1 w - - 3 14"
        },
        "optionArrows": [
         "d4d5",
         "g2g4",
         "d1e1"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Why did Black’s far-away a-pawn win the endgame in the book’s example?",
        "options": [
         "The further a passed pawn is from the enemy king, the harder it is to stop",
         "Pawns on the a-file move faster",
         "Rooks cannot stop a-pawns"
        ],
        "answer": 0,
        "explain": "The book’s final remarks on that game: keep the passed pawn that is furthest from the enemy king."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "White: keep pieces on, push the d-pawn or attack the king.\nBlack: trade, use the queenside majority, and fight for the c-file. Lose the c-file and you lose the game.",
        "character": "ayo"
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "cf2",
  "number": 2,
  "title": "Open Sicilian",
  "source": "Chess Structures, Chapters 8 to 11",
  "scenes": [
   {
    "id": "c2s1",
    "number": 1,
    "title": "Najdorf Type I",
    "summary": "White takes back on d5 with a pawn",
    "skeleton": "8/pp3ppp/3p4/3Pp3/8/8/PPP2PPP/8",
    "lessons": [
     {
      "id": "c2s1l1",
      "title": "Meet Najdorf Type I",
      "exercises": [
       {
        "type": "c-learn",
        "title": "One recapture changes everything",
        "body": "In many Sicilians White trades a knight on d5 and takes back with the e-pawn. The book says even top players make this recapture without judging it properly.\n\nNow White has more pawns on the queenside and Black has more on the kingside. Each side pushes its majority.",
        "pos": {
         "fen": "8/pp3ppp/3p4/3Pp3/8/8/PPP2PPP/8 w - - 0 1",
         "arrows": "c2c5:good f7f5:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "Plans for both sides",
        "body": "White: push the queenside pawns, b-pawn and c-pawn, to make a passed pawn. Rarely, after Black’s f-pawn advances, break with the g-pawn.\n\nBlack: push the f-pawn and attack on the kingside. Or slow White down with the b-pawn.",
        "pos": {
         "fen": "r1bqkb1r/pp2nppp/3p4/1N1Pp3/8/8/PPP2PPP/R1BQKB1R w KQkq - 1 9",
         "arrows": "c2c4:good b2b4:good f7f5:bad"
        }
       },
       {
        "type": "c-move",
        "prompt": "White to move. Start the queenside expansion.",
        "pos": {
         "fen": "r1bqkb1r/pp2nppp/3p4/1N1Pp3/8/8/PPP2PPP/R1BQKB1R w KQkq - 1 9"
        },
        "solution": [
         "c4"
        ],
        "explain": "White’s Plan 1. The c-pawn supports the d5 pawn and prepares to roll forward. This is the main line of the Sveshnikov.",
        "alts": [
         "a4"
        ]
       },
       {
        "type": "c-learn",
        "title": "The bishop surprise",
        "body": "Classic theory calls Black’s dark-squared bishop bad, because Black’s e- and d-pawns sit on dark squares. And White’s light-squared bishop looks bad too, behind the d5 pawn.\n\nThe book’s rule for this structure: Black’s dark bishop is not bad at all. It defends and attacks along the long diagonals. White’s light bishop is often useless.",
        "pos": {
         "fen": "rq2k2r/1p1bbpp1/3p2n1/3Pp2p/p1P4P/2N1B3/PP3PP1/R2QKB1R w KQkq - 2 17",
         "marks": "e7:good f1:bad"
        }
       },
       {
        "type": "c-choice",
        "prompt": "In Najdorf Type I, which bishop does the book say is usually the stronger one?",
        "options": [
         "Black’s dark-squared bishop",
         "White’s light-squared bishop"
        ],
        "answer": 0,
        "explain": "A rule to remember: the “bad” black bishop is a powerful defender and attacker here, while White’s light bishop is blocked by its own d5 pawn."
       },
       {
        "type": "match",
        "prompt": "Match the plan to the side",
        "pairs": [
         [
          "Queenside pawns forward",
          "White"
         ],
         [
          "f-pawn and kingside attack",
          "Black"
         ],
         [
          "b-pawn to slow the queenside",
          "Black"
         ],
         [
          "g-pawn break, rarely",
          "White"
         ]
        ]
       }
      ]
     },
     {
      "id": "c2s1l2",
      "title": "Race on opposite wings",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "White’s king is castled on the queenside. Does that help White’s queenside pawn march?",
        "options": [
         "Yes, the king supports the pawns",
         "No, pushing those pawns would expose White’s own king"
        ],
        "answer": 1,
        "explain": "The book’s game with White castled long: the king on the queenside basically prevents any attempt to expand the queenside majority."
       },
       {
        "type": "c-choice",
        "prompt": "Black has pushed the f-pawn to f5. Which White piece can then hit back along the light diagonal with a g-pawn break?",
        "options": [
         "The light-squared bishop",
         "The queen’s rook"
        ],
        "answer": 0,
        "explain": "Plan 2 for White: a bishop on the light diagonal toward h7 plus the g-pawn break. Rare, but spectacular when it works."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "After the pawn recapture on d5: White plays on the queenside, Black on the kingside. Black’s dark bishop is a hero. Count tempi: whoever’s pawns arrive first usually wins.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c2s2",
    "number": 2,
    "title": "Najdorf Type II",
    "summary": "The fight for the d5 square",
    "skeleton": "8/pp3ppp/3p4/4p3/4P3/8/PPP2PPP/8",
    "lessons": [
     {
      "id": "c2s2l1",
      "title": "Meet Najdorf Type II",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Everything is about d5",
        "body": "Here White still has the e-pawn on e4 and Black has pawns on d6 and e5. The book says every plan in this structure connects to one square: d5.\n\nIf White owns d5, Black is passive. If Black can push the d-pawn to d5, Black takes over.",
        "pos": {
         "fen": "8/pp3ppp/3p4/4p3/4P3/8/PPP2PPP/8 w - - 0 1",
         "marks": "d5"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the square both sides are fighting for.",
        "pos": {
         "fen": "r1bqkb1r/5ppp/p1np1n2/1p2p1B1/4P3/N1N5/PPP2PPP/R2QKB1R w KQkq - 0 9"
        },
        "answer": [
         "d5"
        ],
        "explain": "The hole in front of Black’s backward d6 pawn. A White knight there, backed by more pieces, dominates."
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Put a knight on d5, with enough pieces to take back with a piece, not a pawn.\n2. Push the g-pawn to chase Black’s knight from f6, a defender of d5.\n3. Trade the bishop for that knight.\n4. Push the f-pawn to f5 to keep Black’s bishop off e6.",
        "pos": {
         "fen": "r1bqkb1r/5ppp/p1np1n2/1p2p1B1/4P3/N1N5/PPP2PPP/R2QKB1R w KQkq - 0 9",
         "arrows": "c3d5:good g5f6:good"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Break with the d-pawn to d5 and take the initiative.\n2. Pressure down the c-file so White’s knight cannot easily jump to d5.\n3. Push the b-pawn to kick White’s knight off c3 before it reaches d5.",
        "pos": {
         "fen": "r2q1rk1/1p1nbppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R w - - 5 11",
         "arrows": "d6d5:good a8c8",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "White to move. Remove a defender of d5.",
        "options": [
         "Bishop takes the knight on f6",
         "Develop the bishop",
         "Push the f-pawn"
        ],
        "answer": 0,
        "explain": "White’s Plan 3. With the f6 knight gone, Black can no longer control d5 with pieces. The knight jumps in next.",
        "pos": {
         "fen": "r1bqkb1r/5ppp/p1np1n2/1p2p1B1/4P3/N1N5/PPP2PPP/R2QKB1R w KQkq - 0 9"
        },
        "optionArrows": [
         "g5f6",
         "f1d3",
         "f2f3"
        ]
       }
      ]
     },
     {
      "id": "c2s2l2",
      "title": "Win the d5 square",
      "exercises": [
       {
        "type": "c-move",
        "prompt": "White to move. The defender is gone. Occupy the square.",
        "pos": {
         "fen": "r1bqkb1r/5p1p/p1np1p2/1p2p3/4P3/N1N5/PPP2PPP/R2QKB1R w KQkq - 0 10"
        },
        "solution": [
         "Nd5"
        ],
        "explain": "The knight lands on d5 and nothing can chase it with a pawn. This is the dream outpost of the Sicilian."
       },
       {
        "type": "c-move",
        "prompt": "White to move. Chase the defender of d5 with a pawn.",
        "pos": {
         "fen": "r2q1rk1/1p1nbppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R w - - 5 11"
        },
        "solution": [
         "g4"
        ],
        "explain": "White’s Plan 2, the English Attack. The g-pawn will kick the f6 knight, and with it Black’s control of d5. This is also the start of a kingside attack."
       },
       {
        "type": "c-choice",
        "prompt": "Black finally pushes the d-pawn to d5 and White cannot take back with a piece. What usually happens?",
        "options": [
         "Black takes the initiative",
         "White wins a pawn for free",
         "Nothing changes"
        ],
        "answer": 0,
        "explain": "The book’s Kovchan against Khismatullin game: after a well-prepared d5 break Black gains the initiative."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "One square decides the game: d5. White wants a piece there. Black wants a pawn there. Every move should help one or the other.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c2s3",
    "number": 3,
    "title": "The Hedgehog",
    "summary": "Quills on the sixth rank",
    "skeleton": "8/5ppp/pp1pp3/8/2P1P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c2s3l1",
      "title": "Meet the Hedgehog",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Low, tight and dangerous",
        "body": "Black’s pawns sit on a6, b6, d6 and e6 like a hedgehog’s quills. White has more space, but Black’s pieces defend easily behind the pawns and wait to spring.\n\nNormally, pushing four pawns to the third rank is a mistake. Here it works, because Black’s pieces protect them and keep active breaks ready.",
        "pos": {
         "fen": "8/5ppp/pp1pp3/8/2P1P3/8/PP3PPP/8 w - - 0 1"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "Break on the queenside with the c-pawn, the b-pawn or the a-pawn. Or, once a few pieces are traded, press against the d6 pawn.",
        "pos": {
         "fen": "2r2rk1/1bqnbppp/pp1ppn2/8/2PNP3/P1N1BP2/1P1QB1PP/2R2RK1 w - - 8 14",
         "arrows": "c4c5:good b2b4 a3a4"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Break in the centre with the d-pawn.\n2. Break on the queenside with the b-pawn.\n3. A kingside pawn storm with the g-pawn.\n4. The hardest one: prepare all of them and wait for the right moment.",
        "pos": {
         "fen": "2r2rk1/1bqnbppp/pp1ppn2/8/2PNP3/P1N1BP2/1P1QB1PP/2R2RK1 w - - 8 14",
         "arrows": "d6d5:good b6b5:good g7g5",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "White to move. Prepare to break open the queenside.",
        "options": [
         "b-pawn forward",
         "g-pawn forward",
         "Knight jumps into d5"
        ],
        "answer": 0,
        "explain": "The b-pawn gains space and prepares the c-pawn break. The book says these queenside breaks often give White a big advantage because Black is short of space.",
        "pos": {
         "fen": "2r2rk1/1bqnbppp/pp1ppn2/8/2PNP3/P1N1BP2/1P1QB1PP/2R2RK1 w - - 8 14"
        },
        "optionArrows": [
         "b2b4",
         "g2g4",
         "c3d5"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "White trades a couple of minor pieces. What happens to Black’s d6 pawn?",
        "options": [
         "It becomes a bigger target",
         "It becomes stronger",
         "It does not matter"
        ],
        "answer": 0,
        "explain": "With fewer pieces, Black’s counterplay weakens and the d6 pawn becomes vulnerable. Hedgehog players should avoid too many trades."
       }
      ]
     },
     {
      "id": "c2s3l2",
      "title": "The patient hedgehog",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "Which bishop placement for White makes Black’s d-pawn break most important?",
        "options": [
         "Bishop on the f1-a6 diagonal",
         "Bishop on g2"
        ],
        "answer": 0,
        "explain": "The book: with White’s bishop on the f1-a6 diagonal the d-pawn break is Black’s main plan. With the bishop on g2 the d-pawn break is hard, so the b-pawn break gains strength."
       },
       {
        "type": "c-choice",
        "prompt": "White blocks both of Black’s breaks. What does the book suggest?",
        "options": [
         "Give up",
         "Create kingside threats with the king to h8, rook to g8 and the g-pawn",
         "Trade queens"
        ],
        "answer": 1,
        "explain": "If White cannot answer on the queenside, Black’s kingside play gives an excellent position."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "The hedgehog is coiled, not passive. Black waits, keeps pieces on, and strikes with the d-pawn or b-pawn at the right moment. White breaks on the queenside before Black is ready.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c2s4",
    "number": 4,
    "title": "The Maroczy",
    "summary": "White’s bind with pawns on c4 and e4",
    "skeleton": "8/pp2pp1p/3p2p1/8/2P1P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c2s4l1",
      "title": "Meet the Maroczy",
      "exercises": [
       {
        "type": "c-learn",
        "title": "The bind",
        "body": "White’s pawns on c4 and e4 clamp the d5 square. Black has a bishop on g7 and very little space.\n\nThe main theme is White’s space. So Black wants to trade pieces and fight on in the endgame.",
        "pos": {
         "fen": "8/pp2pp1p/3p2p1/8/2P1P3/8/PP3PPP/8 w - - 0 1",
         "marks": "d5"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Gain more space, a knight on d5, the f-pawn forward.\n2. Then break with the e-pawn or f-pawn.\n3. Put a knight on d5 and wait for Black to take it. The recapture decides the structure.",
        "pos": {
         "fen": "r4rk1/1p2ppbp/1qbp2p1/p1n5/2P1P3/1PN1BP2/P2QB1PP/1R3R1K b - - 6 16",
         "arrows": "c3d5:good f3f4"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Trade pieces to ease the cramp.\n2. Break with the b-pawn.\n3. Break with the f-pawn and attack.\n4. Hit White’s queenside: queen to b4, then the a-pawn to a4.",
        "pos": {
         "fen": "r4rk1/1p2ppbp/1qbp2p1/p1n5/2P1P3/1PN1BP2/P2QB1PP/1R3R1K b - - 6 16",
         "arrows": "b6b4:good a5a4:good",
         "flip": true
        }
       },
       {
        "type": "c-move",
        "prompt": "Black to move. Attack White’s queenside pawns with the queen.",
        "pos": {
         "fen": "r4rk1/1p2ppbp/1qbp2p1/p1n5/2P1P3/1PN1BP2/P2QB1PP/1R3R1K b - - 6 16"
        },
        "solution": [
         "Qb4"
        ],
        "explain": "Black’s Plan 4: the queen goes to b4, hitting c4 and preparing the a-pawn push."
       },
       {
        "type": "match",
        "prompt": "Match the idea",
        "pairs": [
         [
          "Trade pieces",
          "Black eases the cramp"
         ],
         [
          "Knight on d5",
          "White’s favourite square"
         ],
         [
          "Queen to b4",
          "Black hits the queenside"
         ],
         [
          "f-pawn forward",
          "White grabs more space"
         ]
        ]
       }
      ]
     },
     {
      "id": "c2s4l2",
      "title": "Break the bind",
      "exercises": [
       {
        "type": "c-move",
        "prompt": "Black to move. White’s b-pawn is on b3. Push the a-pawn and open a file.",
        "pos": {
         "fen": "r4rk1/1p2ppbp/2bp2p1/p1n5/1qP1P3/1PN1BP2/P2QB1PP/1RR4K b - - 8 17"
        },
        "solution": [
         "a4"
        ],
        "explain": "Exactly the book’s plan: when White plays b3, the a-pawn goes to a4 to trade and open the a-file for Black’s rooks."
       },
       {
        "type": "c-choice",
        "prompt": "White’s knight on d5 is captured, and White takes back with the c-pawn. What kind of game follows?",
        "options": [
         "Quiet, with White squeezing thanks to space",
         "Wild, with mutual attacks"
        ],
        "answer": 0,
        "explain": "The book calls this the symmetric transformation: no natural breaks, so Black can run out of useful moves while White slowly expands."
       },
       {
        "type": "c-choice",
        "prompt": "And if White takes back on d5 with the e-pawn instead?",
        "options": [
         "A sharper game: White attacks the king, Black plays on the queenside",
         "An immediate draw"
        ],
        "answer": 0,
        "explain": "The asymmetric transformation is more tactical. White pushes the f-pawn toward the king, Black hits the c4-d5 chain with the b-pawn."
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "cf3",
  "number": 3,
  "title": "Benoni",
  "source": "Chess Structures, Chapters 12 and 13",
  "scenes": [
   {
    "id": "c3s1",
    "number": 1,
    "title": "Asymmetric Benoni",
    "summary": "Centre majority against queenside majority",
    "skeleton": "8/pp3ppp/3p4/2pP4/4P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c3s1l1",
      "title": "Meet the Benoni",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Majority against majority",
        "body": "White has more pawns in the centre, Black more on the queenside. The book’s main idea: whichever side pushes its majority first usually gets the better game.\n\nWhite is best in a middlegame with many pieces, aiming for a mating attack. As pieces are traded, Black’s chances grow, because a far-away passed pawn is deadly in the endgame.",
        "pos": {
         "fen": "8/pp3ppp/3p4/2pP4/4P3/8/PP3PPP/8 w - - 0 1",
         "arrows": "e4e5:good b7b5:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Break with the e-pawn for an attack or a passed pawn.\n2. e-pawn break, then the f-pawn, for a kingside attack.\n3. f-pawn break and attack down the f-file.\n4. Stop Black’s queenside march, often with the a-pawn or b-pawn.",
        "pos": {
         "fen": "rnbq1rk1/1p3pbp/p2p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 10",
         "arrows": "e4e5:good a2a4"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Advance the queenside pawns and make a passed pawn.\n2. Pressure down the e-file to stop White’s centre.\n3. Kingside counterplay with the h-pawn.\n4. Break White’s centre with the f-pawn.",
        "pos": {
         "fen": "rnbq1rk1/1p3pbp/p2p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 10",
         "arrows": "b7b5:good f8e8",
         "flip": true
        }
       },
       {
        "type": "c-move",
        "prompt": "White to move. Black wants to push the b-pawn. Stop it.",
        "pos": {
         "fen": "rnbq1rk1/1p3pbp/p2p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 10"
        },
        "solution": [
         "a4"
        ],
        "explain": "The book: the most common move here prevents the b-pawn push. Once Black’s queenside majority marches, the Benoni is very hard for White to hold."
       },
       {
        "type": "c-choice",
        "prompt": "Many pieces have been traded. Who usually benefits in the Benoni?",
        "options": [
         "White",
         "Black"
        ],
        "answer": 1,
        "explain": "Black’s queenside majority can make a remote passed pawn. White’s best chances come with many pieces on the board."
       }
      ]
     },
     {
      "id": "c3s1l2",
      "title": "March the majority",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "Black to move. Choose the plan that fits the Benoni.",
        "options": [
         "Prepare the b-pawn push",
         "Small move near the king",
         "Knight steps back"
        ],
        "answer": 0,
        "explain": "Black prepares to roll the queenside pawns. The book warns: once Black’s majority begins its march, there is little White can do.",
        "pos": {
         "fen": "r1bqr1k1/p1n2pbp/1p1p1np1/2pP4/P3P3/2N2P2/1P1NB1PP/1RBQ1RK1 b - - 0 13",
         "flip": true
        },
        "optionArrows": [
         "a7a6",
         "h7h6",
         "f6d7"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Black’s light-squared bishop in the Benoni is often…",
        "options": [
         "The least helpful piece",
         "The best attacker",
         "Always traded on move one"
        ],
        "answer": 0,
        "explain": "The book’s observation: it does not help push the majority and is often blocked by Black’s own queenside pawns."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "Benoni: White pushes the centre pawns and attacks, Black rolls the queenside pawns. Speed is everything. Black’s f-pawn break is strongest after White has pushed the f-pawn, because then the d5 pawn loses support.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c3s2",
    "number": 2,
    "title": "Symmetric Benoni",
    "summary": "A space edge and the e4 square",
    "skeleton": "8/pp3ppp/3p4/2pP4/2P5/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c3s2l1",
      "title": "Meet the symmetric Benoni",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Equal-looking, but cramped",
        "body": "White took back with the e-pawn, so the structure looks symmetrical. Black can develop easily, but White keeps a small space advantage that can grow into a stranglehold.\n\nTwo keys: can Black trade a few minor pieces, and who controls the e4 square?",
        "pos": {
         "fen": "8/pp3ppp/3p4/2pP4/2P5/8/PP3PPP/8 w - - 0 1",
         "marks": "e4"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Expand on the kingside with the f- and g-pawns and attack.\n2. Hit the d6 pawn with a bishop on the diagonal toward b8 and a knight on e4.",
        "pos": {
         "fen": "rnbqr1k1/pp3pbp/3p1np1/2pP4/2P5/2N2N2/PP2BPPP/R1BQ1RK1 w - - 1 10",
         "arrows": "c1f4 c3e4 f2f4:good g2g4:good"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Control e4 and put a knight there.\n2. Break with the b-pawn, even as a pawn sacrifice.\n3. Trade minor pieces to ease the space problem, for example queen to b6, bishop to f5, knight to e4.",
        "pos": {
         "fen": "rnbq1rk1/pp3pbp/3p1np1/2pP4/2P5/2N2N2/PP2BPPP/R1BQ1RK1 b - - 0 9",
         "arrows": "f6e4:good c8f5 b7b5",
         "flip": true
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the key square Black wants for a knight.",
        "pos": {
         "fen": "rnbq1rk1/pp3pbp/3p1np1/2pP4/2P5/2N2N2/PP2BPPP/R1BQ1RK1 b - - 0 9",
         "flip": true
        },
        "answer": [
         "e4"
        ],
        "explain": "A black knight on e4 trades off White’s pieces and blocks the kingside expansion."
       },
       {
        "type": "c-choice",
        "prompt": "White pushes the f-pawn to f4. What should Black usually do?",
        "options": [
         "Answer with the f-pawn to f5 to claim space",
         "Ignore it",
         "Push the h-pawn"
        ],
        "answer": 0,
        "explain": "The book: reply with the f-pawn before it is too late, and then be ready to stop the g-pawn advance."
       }
      ]
     },
     {
      "id": "c3s2l2",
      "title": "Escape the squeeze",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "The book’s Spassky against Fischer game, 1992: what happened when White expanded on the kingside?",
        "options": [
         "Black’s pieces were totally suffocated",
         "Black won with a counterattack",
         "It was a quick draw"
        ],
        "answer": 0,
        "explain": "This is White’s Plan 1 executed to perfection. A lesson for Black: stop the g-pawn advance in time."
       },
       {
        "type": "c-choice",
        "prompt": "White to move. Pick the move that starts White’s Plan 2.",
        "options": [
         "Bishop aims at d6",
         "Push the b-pawn",
         "Knight jumps to b5"
        ],
        "answer": 0,
        "explain": "The bishop targets the d6 pawn along the diagonal, and a knight on e4 will add pressure. The book notes queenside play gains White little here.",
        "pos": {
         "fen": "rnbqr1k1/pp3pbp/3p1np1/2pP4/2P5/2N2N2/PP2BPPP/R1BQ1RK1 w - - 1 10"
        },
        "optionArrows": [
         "c1f4",
         "b2b4",
         "c3b5"
        ]
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "Symmetric Benoni: White expands on the kingside and hits d6. Black fights for e4, trades minor pieces, and uses the b-pawn break as the most active reaction.",
        "character": "ayo"
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "cf4",
  "number": 4,
  "title": "King’s Indian",
  "source": "Chess Structures, Chapters 14 to 18",
  "scenes": [
   {
    "id": "c4s1",
    "number": 1,
    "title": "KID Type I",
    "summary": "Locked centre, open c-file",
    "skeleton": "8/pp3ppp/3p4/3Pp3/4P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c4s1l1",
      "title": "Meet KID Type I",
      "exercises": [
       {
        "type": "c-learn",
        "title": "The open c-file",
        "body": "White’s pawns on d5 and e4 face Black’s d6 and e5, and the c-pawns are gone. The c-file is open.\n\nThe book poses Black’s big question: attack on the kingside anyway, or fight for the c-file? White’s space usually wins the c-file in the long run.",
        "pos": {
         "fen": "8/pp3ppp/3p4/3Pp3/4P3/8/PP3PPP/8 w - - 0 1",
         "arrows": "a1c1:good f7f5:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. If Black owns the c-file, cover the entry squares, then fight for it.\n2. If White owns it, invade the seventh rank and grab the b7 pawn.\n3. Push the a-pawn to gain queenside space.",
        "pos": {
         "fen": "rnbq1rk1/pp3pbp/3p1np1/3Pp3/4P3/2N2N2/PP2BPPP/R1BQ1RK1 b - - 0 9",
         "arrows": "a1c1:good a2a4 f3d2"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Double rooks on the c-file and invade on c2, ideal but rare.\n2. Kingside play with the f-pawn: push it, trade on e4, use the f-file. Speed matters.\n3. Reroute the dark-squared bishop toward b6.",
        "pos": {
         "fen": "rnbq1rk1/pp3pbp/3p1np1/3Pp3/4P3/2N2N2/PP2BPPP/R1BQ1RK1 b - - 0 9",
         "arrows": "f7f5:good g7f6 a8c8",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "Black has both rooks on the c-file early. What does the book say usually happens in the long run?",
        "options": [
         "White still takes over the c-file thanks to more space",
         "Black wins the c-file for good",
         "The rooks get trapped"
        ],
        "answer": 0,
        "explain": "Carlsen against McShane, 2009: Black controlled the c-file early, but White’s space let him take it over."
       },
       {
        "type": "c-choice",
        "prompt": "Black chooses the kingside attack. Which version does the book prefer?",
        "options": [
         "f-pawn forward, then trade on e4 to open the f-file, fast",
         "f-pawn to f4 and a slow g-pawn march"
        ],
        "answer": 0,
        "explain": "White can create diversions on the c-file, so Black’s kingside play must be fast. Opening the f-file is quicker."
       }
      ]
     },
     {
      "id": "c4s1l2",
      "title": "Endgames on the c-file",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "A rook reaches the seventh rank through the open c-file. What does it usually win?",
        "options": [
         "The b7 pawn",
         "The h7 pawn",
         "Nothing"
        ],
        "answer": 0,
        "explain": "White’s Plan 2: a seventh-rank invasion that collects the b7 pawn."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "KID Type I: the c-file is the battleground. White uses space to win it. Black must be quick on the kingside or very precise on the queenside.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c4s2",
    "number": 2,
    "title": "KID Type II",
    "summary": "Fully locked centre",
    "skeleton": "8/pp3ppp/3p4/2pPp3/2P1P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c4s2l1",
      "title": "Meet KID Type II",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Locked tight",
        "body": "Pawns on c4, d5 and e4 for White meet c5, d6 and e5 for Black. Nothing can break through the centre, so both sides go to the wings.\n\nThe book says White is slightly better thanks to space, but the position is so complex that Black always has chances.",
        "pos": {
         "fen": "8/pp3ppp/3p4/2pPp3/2P1P3/8/PP3PPP/8 w - - 0 1",
         "arrows": "b2b4:good f7f5:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Queenside: the b-pawn break and invade down the b-file.\n2. The f-pawn break in the centre.\n3. Lock the kingside with the g-pawn, then play on the queenside.\n4. Trade light-squared bishops to weaken Black’s attack.",
        "pos": {
         "fen": "rnbqnrk1/pp3pbp/3p2p1/2pPp3/2P1P3/2N5/PP2BPPP/R1BQNRK1 b - - 3 9",
         "arrows": "b2b4:good f2f4 g2g4"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Kingside attack: f-pawn to f4, then the g-pawn.\n2. f-pawn takes on e4 to open the f-file, faster but weaker.\n3. The h-pawn push.\nIf White is already breaking through on the queenside, the slow f4 plan is too slow.",
        "pos": {
         "fen": "rnbqnrk1/pp3pbp/3p2p1/2pPp3/2P1P3/2N5/PP2BPPP/R1BQNRK1 b - - 3 9",
         "arrows": "f7f5:good g6g5",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "Black to move. Choose the plan every King’s Indian player knows.",
        "options": [
         "f-pawn forward",
         "b-pawn forward",
         "h-pawn forward"
        ],
        "answer": 0,
        "explain": "Black plays the f-pawn in essentially every game in this structure, says the book. It attacks the base of White’s chain on e4.",
        "pos": {
         "fen": "rnbqnrk1/pp3pbp/3p2p1/2pPp3/2P1P3/2N5/PP2BPPP/R1BQNRK1 b - - 3 9",
         "flip": true
        },
        "optionArrows": [
         "f7f5",
         "b7b5",
         "h7h5"
        ]
       }
      ]
     },
     {
      "id": "c4s2l2",
      "title": "Choose your speed",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "White is already creating threats on the queenside. Which Black kingside plan fits?",
        "options": [
         "f-pawn takes on e4 to open the f-file quickly",
         "f-pawn to f4, then a slow g-pawn march"
        ],
        "answer": 0,
        "explain": "When White is fast on the queenside, Black needs the quicker plan. The slow pawn storm is for when White’s queenside play is under control."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "KID Type II: both sides race on opposite wings. Black’s f-pawn break comes in every game. White answers with queenside breaks and keeps the light-squared bishop trade in mind.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c4s3",
    "number": 3,
    "title": "KID Type III",
    "summary": "The chain battle",
    "skeleton": "8/ppp2ppp/3p4/3Pp3/2P1P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c4s3l1",
      "title": "Meet KID Type III",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Attack the base",
        "body": "White’s chain is c4, d5, e4. Black’s is c7, d6, e5. White hits the base of Black’s chain with the c-pawn break. Black hits the base of White’s chain with the f-pawn.\n\nWhite plays for material on the queenside. Black plays for mate on the kingside.",
        "pos": {
         "fen": "8/ppp2ppp/3p4/3Pp3/2P1P3/8/PP3PPP/8 w - - 0 1",
         "arrows": "c4c5:good f7f5:bad"
        }
       },
       {
        "type": "c-choice",
        "prompt": "White to move. Start the queenside play at once.",
        "options": [
         "b-pawn forward",
         "g-pawn forward",
         "Knight to the edge"
        ],
        "answer": 0,
        "explain": "The b-pawn supports the c-pawn break that will hit Black’s chain at its base. This is the famous Bayonet Attack.",
        "pos": {
         "fen": "r1bq1rk1/ppp1npbp/3p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 1 9"
        },
        "optionArrows": [
         "b2b4",
         "g2g4",
         "f3h4"
        ]
       },
       {
        "type": "c-choice",
        "prompt": "Black to move. White’s knight has gone to d3 to support the queenside. Start your attack.",
        "options": [
         "f-pawn hits e4",
         "Knight to b6"
        ],
        "answer": 0,
        "explain": "The f-pawn hits the base of White’s chain. Black’s Plan 1 continues with the pawn to f4 and the g-pawn storm.",
        "pos": {
         "fen": "r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2NN4/PP2BPPP/R1BQ1RK1 b - - 4 10",
         "flip": true
        },
        "optionArrows": [
         "f7f5",
         "d7b6"
        ]
       },
       {
        "type": "c-learn",
        "title": "Black’s full plan",
        "body": "After the f-pawn reaches f4, Black storms with the g-pawn to g4 and g3, or trades on f3 to attack the new base of White’s chain. The light-squared bishop is vital for this attack: the book shows how hard attacking is without it.",
        "pos": {
         "fen": "r1bq1rk1/ppp1n1bp/3p1np1/3Pp3/2P1Pp2/2NN1P2/PP1BB1PP/R2Q1RK1 w - - 0 13",
         "arrows": "g6g5:good g5g4:good",
         "flip": true
        }
       },
       {
        "type": "match",
        "prompt": "Match the plan to the side",
        "pairs": [
         [
          "c-pawn break against d6",
          "White"
         ],
         [
          "f-pawn break against e4",
          "Black"
         ],
         [
          "g-pawn storm",
          "Black"
         ],
         [
          "Invade down the c-file",
          "White"
         ]
        ]
       }
      ]
     },
     {
      "id": "c4s3l2",
      "title": "Who gets there first?",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "White locks the kingside first with the g-pawn. Why?",
        "options": [
         "To stop Black’s attack, then play on the queenside freely",
         "To attack Black’s king",
         "To free the queen"
        ],
        "answer": 0,
        "explain": "Van Wely against Krylov, 2004: White blocks the kingside, then advances on the queenside with a free hand."
       },
       {
        "type": "c-choice",
        "prompt": "Black has traded the light-squared bishop. What does that mean for Black’s attack?",
        "options": [
         "It becomes much weaker",
         "It becomes stronger",
         "No change"
        ],
        "answer": 0,
        "explain": "Azarov against Volke, 2007: without that bishop it is very difficult for Black to create serious kingside threats."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "KID Type III is a race. White: c-pawn break, invade, trade light bishops. Black: f-pawn, g-pawn, keep the light bishop for the attack.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c4s4",
    "number": 4,
    "title": "Open KID",
    "summary": "Black takes on d4: the d6 pawn target",
    "skeleton": "8/ppp2p1p/3p2p1/8/2P1P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c4s4l1",
      "title": "Meet the Open King’s Indian",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Space against activity",
        "body": "Black captured on d4, so White has c4 and e4 against Black’s d6. White has more space and the d6 pawn can become a target.\n\nThe opening moves decide a lot: if White arranges pieces ideally, Black faces long defence.",
        "pos": {
         "fen": "8/ppp2p1p/3p2p1/8/2P1P3/8/PP3PPP/8 w - - 0 1",
         "marks": "d6:bad"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap White’s main target in this structure.",
        "pos": {
         "fen": "r1bq1rk1/pp1n1pbp/2pp1np1/8/2PNP3/2N5/PP3PPP/R1BQRBK1 b - - 0 10"
        },
        "answer": [
         "d6"
        ],
        "explain": "The backward d6 pawn sits on a half-open file. White’s rooks and pieces aim at it."
       },
       {
        "type": "c-learn",
        "title": "Plans for both sides",
        "body": "White: press the d6 pawn on the d-file, expand on the kingside with the f-pawn, avoid trades.\n\nBlack: trade pieces, knights to e5 and c5, queen to b6 or b4 against c4, or break with the d-pawn or f-pawn.",
        "pos": {
         "fen": "r1bq1rk1/pp1n1pbp/2pp1np1/8/2PNP3/2N5/PP3PPP/R1BQRBK1 b - - 0 10",
         "arrows": "d7c5:good f6e4",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "Black to move. Bring a knight to its best square.",
        "options": [
         "Knight to c5",
         "Knight goes back home",
         "Push the h-pawn"
        ],
        "answer": 0,
        "explain": "Black’s Plan 2: knights on c5 and e5, then pressure on White’s c4 and e4 pawns. Active pieces are Black’s compensation for the weak d6 pawn.",
        "pos": {
         "fen": "r1bq1rk1/pp1n1pbp/2pp1np1/8/2PNP3/2N5/PP3PPP/R1BQRBK1 b - - 0 10",
         "flip": true
        },
        "optionArrows": [
         "d7c5",
         "d7b8",
         "h7h5"
        ]
       }
      ]
     },
     {
      "id": "c4s4l2",
      "title": "Squeeze or strike",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "White’s most important task in the Open King’s Indian, says the book:",
        "options": [
         "Keep pieces coordinated and avoid trades",
         "Trade everything",
         "Attack at once"
        ],
        "answer": 0,
        "explain": "If White keeps pieces coordinated, the d6 pawn stays weak and kingside expansion comes easily. Black must stay active or trade before White settles."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "Open KID: White squeezes and targets d6. Black must keep creating threats or trade pieces. The g-pawn push that looks ugly can be very effective for Black, the book shows.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c4s5",
    "number": 5,
    "title": "KID Complex",
    "summary": "Pawns traded on e5: the battle for d4",
    "skeleton": "8/pp3p1p/2p3p1/4p3/2P1P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c4s5l1",
      "title": "Meet the King’s Indian complex",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Symmetry with a twist",
        "body": "When pawns are traded on e5, the structure looks symmetrical. The difference is the c-pawns. White’s c4 pawn gives space. Black’s c6 pawn guards d5.\n\nBlack fights for the d4 square. White wants to push the c-pawn to c5 and use d6.",
        "pos": {
         "fen": "8/pp3p1p/2p3p1/4p3/2P1P3/8/PP3PPP/8 w - - 0 1",
         "marks": "d4:bad d6:good"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the square Black wants to control and occupy.",
        "pos": {
         "fen": "8/pp3p1p/2p3p1/4p3/2P1P3/8/PP3PPP/8 w - - 0 1"
        },
        "answer": [
         "d4"
        ],
        "explain": "No White pawn can ever attack d4 now. In Danailov against Kasparov, 1980, Black’s dark-square control around d4 decided the game."
       },
       {
        "type": "c-learn",
        "title": "Plans for both sides",
        "body": "White: push the c-pawn to c5 and put a piece on d6, guard d4, expand with the a- and b-pawns.\n\nBlack: control d4 and stop White’s c-pawn push. If White does push it, react quickly with the f-pawn and kingside play.",
        "pos": {
         "fen": "rnbr2k1/ppp2pbp/5np1/4p1B1/2P1P3/2N2N2/PP2BPPP/R3K2R b KQ - 1 9",
         "arrows": "c4c5:good",
         "flip": false
        }
       },
       {
        "type": "c-choice",
        "prompt": "If Black can stop White’s c-pawn push for good, who is doing well?",
        "options": [
         "Black",
         "White"
        ],
        "answer": 0,
        "explain": "The book: if the c-pawn advance can be permanently banned, Black is generally doing well."
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "cf5",
  "number": 5,
  "title": "French",
  "source": "Chess Structures, Chapters 19 to 21",
  "scenes": [
   {
    "id": "c5s1",
    "number": 1,
    "title": "French Type I",
    "summary": "The battle for e5",
    "skeleton": "8/ppp3pp/4p3/3p4/3P4/8/PPP2PPP/8",
    "lessons": [
     {
      "id": "c5s1l1",
      "title": "Meet French Type I",
      "exercises": [
       {
        "type": "c-learn",
        "title": "One square decides it",
        "body": "Black broke White’s chain with the f-pawn and the e-pawns are gone. Now Black has a backward e6 pawn and White has a beautiful square on e5.\n\nThe book: if White firmly controls e5, White is better. Everything in this structure revolves around that square.",
        "pos": {
         "fen": "8/ppp3pp/4p3/3p4/3P4/8/PPP2PPP/8 w - - 0 1",
         "marks": "e5:good e6:bad"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the square White must control.",
        "pos": {
         "fen": "r1b1k2r/1pq3pp/p1nbpn2/3p4/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w kq - 0 13"
        },
        "answer": [
         "e5"
        ],
        "explain": "An outpost in front of Black’s backward e6 pawn. A knight there, or even a rook or bishop, dominates."
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Control e5 and put a knight there.\n2. Double rooks on the e-file against the e6 pawn.\n3. Once e5 is secure, expand on the kingside and attack.",
        "pos": {
         "fen": "r1b1k2r/1pq3pp/p1nbpn2/3p4/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w kq - 0 13",
         "arrows": "f3e5:good f1e1"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Pressure the d4 pawn: c-pawn takes on d4, knight on c6, queen on b6.\n2. Bring the light bishop to h5 or g6 via d7 and e8.\n3. Double rooks on the f-file, maybe sacrifice the exchange on f3.\n4. Break with the e-pawn for an isolated but passed d-pawn.",
        "pos": {
         "fen": "r1b1k2r/1pq3pp/p1nbpn2/3p4/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w kq - 0 13",
         "arrows": "c8d7 d7e8 e8h5 e6e5:good",
         "flip": true
        }
       },
       {
        "type": "match",
        "prompt": "Match the idea",
        "pairs": [
         [
          "Knight on e5",
          "White’s dream"
         ],
         [
          "Backward e6 pawn",
          "Black’s weakness"
         ],
         [
          "Rook takes on f3",
          "Black’s exchange sacrifice"
         ],
         [
          "e-pawn break",
          "Black’s freeing move"
         ]
        ]
       }
      ]
     },
     {
      "id": "c5s1l2",
      "title": "Win or lose e5",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "The book says this structure is fairly one-dimensional. What is the key skill for both sides?",
        "options": [
         "Knowing when entering it is a good idea",
         "Memorising long lines",
         "Trading queens early"
        ],
        "answer": 0,
        "explain": "Once White controls e5 the game follows the same path again and again. So the decision to enter the structure is what matters."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "French Type I: e5 is everything. White occupies it. Black attacks d4, frees the light bishop, and looks for the e-pawn break or the exchange sacrifice on f3.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c5s2",
    "number": 2,
    "title": "French Type II",
    "summary": "White’s e5 wedge with the d-pawn gone",
    "skeleton": "8/pp3ppp/4p3/3pP3/8/2P5/PP3PPP/8",
    "lessons": [
     {
      "id": "c5s2l1",
      "title": "Meet French Type II",
      "exercises": [
       {
        "type": "c-learn",
        "title": "A wedge on e5",
        "body": "White keeps a pawn on e5, the d-pawns are traded and Black has d5 and e6. White owns the d4 square and has chances for a mating attack on Black’s kingside.",
        "pos": {
         "fen": "8/pp3ppp/4p3/3pP3/8/2P5/PP3PPP/8 w - - 0 1",
         "marks": "d4:good"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Control d4 and put a knight there.\n2. Attack the base of Black’s chain with the f-pawn: f4, f5, take on e6.\n3. Kingside attack with the f-pawn to f6 and pieces.\n4. Castle long and storm with the h- and g-pawns.",
        "pos": {
         "fen": "r1bq1rk1/1p1n1ppp/p1n1p3/2bpP3/3N1P1P/2N1B3/PPPQ2P1/2KR1B1R b - - 0 11",
         "arrows": "f4f5:good d4e6"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Undermine White’s chain with the f-pawn to f6, the best way to distract from the attack.\n2. Undermine e5 with the g-pawn.\n3. Simplify.\n4. Trade or free the bad light bishop.\n5. A queenside pawn storm, especially if White castled long.",
        "pos": {
         "fen": "r1bq1rk1/1p1n1ppp/p1n1p3/2bpP3/3N1P1P/2N1B3/PPPQ2P1/2KR1B1R b - - 0 11",
         "arrows": "f7f6:good b7b5:good",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "White has castled long. Which Black plan becomes an attack, not just a positional idea?",
        "options": [
         "The queenside pawn storm with the b-pawn",
         "Trading queens",
         "Doing nothing"
        ],
        "answer": 0,
        "explain": "With White’s king on the queenside, Black’s b-pawn march goes straight at it. The book shows opposite-flank storms after long castling."
       }
      ]
     },
     {
      "id": "c5s2l2",
      "title": "The bad bishop that is not bad",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "Black’s light bishop sits outside the pawn chain on g6. Is it bad?",
        "options": [
         "No, outside the chain it can be strong",
         "Yes, always"
        ],
        "answer": 0,
        "explain": "Maze against Ni Hua, 2011: a bad bishop outside the chain can be very strong."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "French Type II: White owns d4 and attacks. Black hits the chain with the f-pawn, frees the light bishop and storms the queenside if White castled long.",
        "character": "ayo"
       }
      ]
     }
    ]
   },
   {
    "id": "c5s3",
    "number": 3,
    "title": "French Type III",
    "summary": "The full pawn chain",
    "skeleton": "8/pp3ppp/4p3/3pP3/3P4/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c5s3l1",
      "title": "Meet French Type III",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Chain against chain",
        "body": "White’s chain d4 and e5 points at Black’s king. Black’s chain d5 and e6 points at the queenside. White attacks the base, e6, with the f-pawn. Black attacks the base, d4, with the c-pawn.",
        "pos": {
         "fen": "8/pp3ppp/4p3/3pP3/3P4/8/PP3PPP/8 w - - 0 1",
         "arrows": "f2f4:good f4f5:good c7c5:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "White’s plans",
        "body": "1. Hit the base with the f-pawn to f5 and take on e6.\n2. f-pawn to f6 and threats on g7.\n3. Pieces at the king: rooks on the third rank, bishop toward h7, queen to h5. The famous bishop sacrifice on h7 lives here.",
        "pos": {
         "fen": "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5",
         "arrows": "f1d3 d3h7:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "Black’s plans",
        "body": "1. Hit d4: c-pawn, knight on c6, queen on b6, invade on the c-file.\n2. Push the c-pawn to c4, then the b-pawn to hit c3. Slow, best if Black castled long.\n3. Trade light bishops.\n4. Slow White’s attack with the f-pawn.",
        "pos": {
         "fen": "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5",
         "arrows": "d8b6:good c6d4",
         "flip": true
        }
       },
       {
        "type": "c-choice",
        "prompt": "Black to move. Add pressure to the base of White’s chain.",
        "options": [
         "Queen to b6, hitting d4 and b2",
         "Push the h-pawn",
         "Push the g-pawn"
        ],
        "answer": 0,
        "explain": "Queen to b6 joins the knight and c-pawn against d4. Black’s Plan 1: attack the base of the chain.",
        "pos": {
         "fen": "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5",
         "flip": true
        },
        "optionArrows": [
         "d8b6",
         "h7h5",
         "g7g5"
        ]
       },
       {
        "type": "match",
        "prompt": "Match the idea",
        "pairs": [
         [
          "f-pawn to f5",
          "White hits the base e6"
         ],
         [
          "Queen to b6",
          "Black hits the base d4"
         ],
         [
          "Bishop sacrifice on h7",
          "White’s famous attack"
         ],
         [
          "c-pawn to c4",
          "Black’s slow queenside plan"
         ]
        ]
       }
      ]
     },
     {
      "id": "c5s3l2",
      "title": "Guard the entry points",
      "exercises": [
       {
        "type": "c-choice",
        "prompt": "Black controls the c-file. Can White still be fine?",
        "options": [
         "Yes, if White covers the entry squares like c2 and c1 and attacks on the kingside",
         "No, the c-file always wins"
        ],
        "answer": 0,
        "explain": "Granda Zuniga against Narciso Dublan, 2012: White gave up the c-file, covered the entry points and went ahead with the kingside plan."
       },
       {
        "type": "c-learn",
        "title": "Remember",
        "body": "French Type III: both sides attack the other’s base. White’s kingside attack is very strong while the centre stays closed, so Black must break with the c-pawn or the f-pawn in time.",
        "character": "ayo"
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "cf6",
  "number": 6,
  "title": "Seven More Structures",
  "source": "Chess Structures, Chapter 22",
  "scenes": [
   {
    "id": "c6s1",
    "number": 1,
    "title": "3-3 vs 4-2",
    "summary": "Open, simple, not a draw",
    "skeleton": "8/pp3ppp/4p3/8/2P5/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c6s1l1",
      "title": "Meet the 3-3 against 4-2",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Count the pawns",
        "body": "White has three pawns on each wing. Black has two on the queenside and four on the kingside. It often comes from the Caro-Kann or Slav after a central trade.\n\nPlayers often agree draws here. The book says it is by no means drawish.",
        "pos": {
         "fen": "8/pp3ppp/4p3/8/2P5/8/PP3PPP/8 w - - 0 1"
        }
       },
       {
        "type": "c-tap",
        "prompt": "Tap the side of the board where Black has fewer pawns. Tap any of Black’s pawns there.",
        "pos": {
         "fen": "r2qk2r/pp1n1ppp/4pnb1/2b5/2P5/3B1NN1/PP3PPP/R1BQ1RK1 w kq - 0 11"
        },
        "answer": [
         "a7",
         "b7"
        ],
        "explain": "Black has two pawns on the queenside against White’s three. Black uses them for a minority attack.",
        "any": true
       },
       {
        "type": "c-learn",
        "title": "Plans for both sides",
        "body": "White: control the d-file and invade the seventh rank, and push the queenside majority to create a passed pawn.\n\nBlack: control the d-file too, and run a minority attack with the a- and b-pawns. If it works, Black wins the endgame with four kingside pawns against three.\n\nBoth sides play on the queenside. A kingside attack in such an open position usually backfires. The bishop pair is extra valuable here.",
        "pos": {
         "fen": "r2qk2r/pp1n1ppp/4pnb1/2b5/2P5/3B1NN1/PP3PPP/R1BQ1RK1 w kq - 0 11",
         "arrows": "a1d1:good b2b4 b7b5:bad"
        }
       },
       {
        "type": "c-choice",
        "prompt": "In the 3-3 against 4-2 structure, where do both sides usually play?",
        "options": [
         "The queenside",
         "The kingside"
        ],
        "answer": 0,
        "explain": "The kings are castled kingside and the position is open, so both sides avoid kingside adventures and fight on the queenside and the d-file."
       }
      ]
     }
    ]
   },
   {
    "id": "c6s2",
    "number": 2,
    "title": "The Panov",
    "summary": "White’s c5 chain and a queenside passed pawn",
    "skeleton": "8/pp3ppp/4p3/2Pp4/3P4/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c6s2l1",
      "title": "Meet the Panov structure",
      "exercises": [
       {
        "type": "c-learn",
        "title": "A pawn wedge on c5",
        "body": "White has pushed the c-pawn to c5 next to the d4 pawn. White’s plan is clear: push the b-pawn up to b5 and then the c-pawn to c6 for a queenside passed pawn.",
        "pos": {
         "fen": "8/pp3ppp/4p3/2Pp4/3P4/8/PP3PPP/8 w - - 0 1",
         "arrows": "b2b5:good c5c6:good"
        }
       },
       {
        "type": "c-move",
        "prompt": "Black to move. Attack the front of White’s chain before it rolls.",
        "pos": {
         "fen": "rnbq1rk1/pp2bppp/4pn2/2Pp4/3P4/2NB1N2/PP3PPP/R1BQK2R b KQ - 2 8",
         "flip": true
        },
        "solution": [
         "b6"
        ],
        "explain": "Black’s Plan 1: hit the c5 pawn with the b-pawn and trade off White’s most dangerous pawn."
       },
       {
        "type": "c-move",
        "prompt": "Black to move. White pushed the b-pawn to support the chain. Stop it from going further.",
        "pos": {
         "fen": "rnbq1rk1/p3bppp/1p2pn2/2Pp4/1P1P4/2NB1N2/P4PPP/R1BQK2R b KQ - 0 9",
         "flip": true
        },
        "solution": [
         "a5"
        ],
        "explain": "The a-pawn hits the b4 pawn so White cannot keep the chain together. Black keeps attacking the front of the chain."
       },
       {
        "type": "c-choice",
        "prompt": "Black’s other plan against the Panov:",
        "options": [
         "Hit the base: knight on c6, bishop on f6, knight on e4",
         "Push the h-pawn",
         "Trade queens immediately"
        ],
        "answer": 0,
        "explain": "Attacking the d4 base is Black’s Plan 2, often combined with the f-pawn and a knight on e4."
       }
      ]
     }
    ]
   },
   {
    "id": "c6s3",
    "number": 3,
    "title": "The Dragon",
    "summary": "Tactics first, but know the plans",
    "skeleton": "8/pp2pp1p/3p2p1/8/4P3/8/PPP2PPP/8",
    "lessons": [
     {
      "id": "c6s3l1",
      "title": "Meet the Dragon formation",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Fire on the long diagonal",
        "body": "Black’s bishop on g7 breathes fire down the long diagonal. Black castles short. White chooses where to castle, and that choice decides the game’s character.",
        "pos": {
         "fen": "8/pp2pp1p/3p2p1/8/4P3/8/PPP2PPP/8 w - - 0 1",
         "arrows": "g7a1:bad"
        }
       },
       {
        "type": "c-learn",
        "title": "Plans for both sides",
        "body": "White castled long: storm with the h-pawn and attack down the h-file.\nWhite castled short: play in the centre, rook on the d-file, knight to d5.\n\nBlack against long castling: attack on the queenside at all costs, use the c-file, and remember the exchange sacrifice: rook takes the knight on c3 to wreck White’s pawns.",
        "pos": {
         "fen": "2rq1rk1/pp1bppbp/3p1np1/4n3/3NP3/1BN1BP2/PPPQ2PP/2KR3R w - - 9 12",
         "arrows": "h2h4:good c8c3:bad"
        }
       },
       {
        "type": "c-choice",
        "prompt": "White has castled long in the Dragon. What must Black do?",
        "options": [
         "Attack on the queenside at all costs",
         "Defend quietly",
         "Trade queens"
        ],
        "answer": 0,
        "explain": "Opposite castling means a race. Black uses the c-file, the a- and b-pawns and the rook sacrifice on c3."
       }
      ]
     }
    ]
   },
   {
    "id": "c6s4",
    "number": 4,
    "title": "The Scheveningen",
    "summary": "Small centre, many plans",
    "skeleton": "8/pp3ppp/3pp3/8/4P3/8/PPP2PPP/8",
    "lessons": [
     {
      "id": "c6s4l1",
      "title": "Meet the Scheveningen",
      "exercises": [
       {
        "type": "c-learn",
        "title": "A small, flexible centre",
        "body": "Black’s pawns on d6 and e6 make a small, sturdy centre. It comes from almost every Sicilian. Strategy is simple, tactics are not.",
        "pos": {
         "fen": "8/pp3ppp/3pp3/8/4P3/8/PPP2PPP/8 w - - 0 1"
        }
       },
       {
        "type": "c-move",
        "prompt": "White to move. Launch the kingside pawn storm right away.",
        "pos": {
         "fen": "rnbqkb1r/pp3ppp/3ppn2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6"
        },
        "solution": [
         "g4"
        ],
        "explain": "White’s Plan 1: the g-pawn storm, later joined by the h-pawn. In this exact position it is the famous Keres Attack."
       },
       {
        "type": "c-learn",
        "title": "Plans for both sides",
        "body": "White: storm with the g- and h-pawns, or push the f-pawn to f5 against e6, or the f-pawn then e-pawn.\n\nBlack: break with the d-pawn to d5, play on the c-file with a knight on c4, or storm the queenside if White castled long.",
        "pos": {
         "fen": "rnbqkb1r/pp3ppp/3ppn2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
         "arrows": "g2g4:good f2f4 d6d5:bad"
        }
       },
       {
        "type": "c-choice",
        "prompt": "Black achieves the d-pawn break to d5 and White pushes the e-pawn past it. Which structure appears?",
        "options": [
         "A French-type structure",
         "A Benoni",
         "The Stonewall"
        ],
        "answer": 0,
        "explain": "The book lists the transformations: the d5 break answered by e5 gives a French structure, which you already know how to play."
       }
      ]
     }
    ]
   },
   {
    "id": "c6s5",
    "number": 5,
    "title": "The Benko",
    "summary": "A pawn for lasting pressure",
    "skeleton": "8/4pp1p/3p2p1/2pP4/4P3/8/PP3PPP/8",
    "lessons": [
     {
      "id": "c6s5l1",
      "title": "Meet the Benko structure",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Gambit compensation",
        "body": "Black gave up a pawn early. In return Black has one solid group of pawns, while White has two islands. Black’s rooks press down the a- and b-files at White’s queenside pawns.",
        "pos": {
         "fen": "r2q1rk1/3nppbp/3p1np1/2pP4/4P3/2N2NP1/PP3PKP/R1BQ3R w - - 5 12",
         "arrows": "a8a2:bad f8b8:bad",
         "flip": true
        }
       },
       {
        "type": "c-learn",
        "title": "How should White play?",
        "body": "White must eventually break in the centre with the e-pawn or f-pawn, borrowing ideas from the Benoni. Just trading queenside pawns usually leaves White’s extra a-pawn too weak to win.",
        "pos": {
         "fen": "r2q1rk1/3nppbp/3p1np1/2pP4/4P3/2N2NP1/PP3PKP/R1BQ3R w - - 5 12",
         "arrows": "e4e5:good"
        }
       },
       {
        "type": "c-choice",
        "prompt": "Black wins the pawn back and the position becomes nearly symmetrical. Who is better, says the book?",
        "options": [
         "Black",
         "White"
        ],
        "answer": 0,
        "explain": "Almost all nearly-symmetrical Benko positions favour Black once the pawn is regained. The catch is the “if”."
       }
      ]
     }
    ]
   },
   {
    "id": "c6s6",
    "number": 6,
    "title": "Closed Ruy Lopez",
    "summary": "Like the King’s Indian, one file over",
    "skeleton": "8/5ppp/p2p4/1ppPp3/4P3/2P5/PP3PPP/8",
    "lessons": [
     {
      "id": "c6s6l1",
      "title": "Meet the Closed Ruy Lopez",
      "exercises": [
       {
        "type": "c-learn",
        "title": "A cousin of KID Type II",
        "body": "The centre is locked like in the King’s Indian, but the c-pawns stand on c3 and c4. White has no extra queenside space here, so Black often succeeds with active queenside play.",
        "pos": {
         "fen": "8/5ppp/p2p4/1ppPp3/4P3/2P5/PP3PPP/8 w - - 0 1"
        }
       },
       {
        "type": "c-learn",
        "title": "Plans for both sides",
        "body": "White: kingside attack with the g-pawn and a knight travelling via d2, f1 and g3 to f5, or with the f-pawn. Or queenside play with the a- and b-pawns.\n\nBlack: queenside play with the a- and b-pawns, or the f-pawn kingside push.",
        "pos": {
         "fen": "r1bn1rk1/2q1bppp/p2p1n2/1ppPp3/4P3/2P2N1P/PPBN1PP1/R1BQR1K1 w - - 1 14",
         "arrows": "a2a4:good f3d2 b5b4:bad"
        }
       },
       {
        "type": "c-choice",
        "prompt": "Why does White often close the queenside before attacking on the kingside?",
        "options": [
         "So Black’s queenside play cannot strike first",
         "To trap Black’s queen",
         "Because the rules require it"
        ],
        "answer": 0,
        "explain": "Karpov blocked the queenside, even with a bishop on a7, and then won on the kingside."
       }
      ]
     }
    ]
   },
   {
    "id": "c6s7",
    "number": 7,
    "title": "The Lopez Formation",
    "summary": "Central tension with c3, d4, e4",
    "skeleton": "8/5ppp/p2p4/1pp1p3/3PP3/2P5/PP3PPP/8",
    "lessons": [
     {
      "id": "c6s7l1",
      "title": "Meet the Lopez formation",
      "exercises": [
       {
        "type": "c-learn",
        "title": "Tension in the centre",
        "body": "White has c3, d4 and e4 against Black’s c5, d6 and e5. Nobody has committed yet. How the tension resolves decides which structure you get.",
        "pos": {
         "fen": "r4rk1/2qbbppp/p2p1n2/npp1p3/3PP3/2P2N1P/PPB2PP1/R1BQRNK1 b - - 4 13",
         "marks": "d4 c5:bad e5:bad"
        }
       },
       {
        "type": "match",
        "prompt": "Match the trade to the structure you get",
        "pairs": [
         [
          "White pushes the d-pawn past",
          "Closed Ruy Lopez"
         ],
         [
          "Black takes on d4 with the e-pawn, White pushes d5",
          "Asymmetric Benoni"
         ],
         [
          "Black takes on d4 with the c-pawn, White pushes d5",
          "KID Type I"
         ]
        ]
       },
       {
        "type": "c-learn",
        "title": "You know them all now",
        "body": "The Lopez formation ties the book together: almost every way the centre can resolve leads to a structure you have already studied. That is the real skill: seeing which structure is coming and steering toward the one that suits you.",
        "character": "ayo"
       }
      ]
     }
    ]
   }
  ]
 }
]
