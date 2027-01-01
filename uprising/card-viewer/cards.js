window.DATA = {
 "walk": 5,
 "energy": 3,
 "hand": 5,
 "heroes": {
  "dave": {
   "name": "Dave",
   "cls": "Bulwark",
   "hp": 46,
   "cards": [
    {
     "id": "knuckle",
     "name": "Knuckle",
     "cost": 1,
     "kind": "hit",
     "text": "6 damage, next to you",
     "who": "robot",
     "n": 1,
     "of": "Strike",
     "src": "basic",
     "copies": 3,
     "live": 3
    },
    {
     "id": "plating",
     "name": "Plating",
     "cost": 1,
     "kind": "block",
     "text": "Block 5",
     "who": "",
     "n": 0,
     "of": "Defend",
     "src": "basic",
     "copies": 3,
     "live": 3
    },
    {
     "id": "rigslam",
     "name": "Rig Slam",
     "cost": 2,
     "kind": "hit",
     "text": "8 damage, then it takes 50% more for 2 rounds",
     "who": "robot",
     "n": 1,
     "of": "Bash",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "bodycheck",
     "name": "Body Check",
     "cost": 1,
     "kind": "hit",
     "text": "Damage equal to your block",
     "who": "robot",
     "n": 1,
     "of": "Body Slam",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "jawbreaker",
     "name": "Jaw Breaker",
     "cost": 2,
     "kind": "hit",
     "text": "13 damage. This round it takes 50% more and hits 25% weaker",
     "who": "robot",
     "n": 1,
     "of": "Uppercut",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "outrage",
     "name": "Outrage",
     "cost": 0,
     "kind": "hit",
     "text": "9 damage. Everyone gets a copy of this card in their used pile",
     "who": "robot",
     "n": 1,
     "of": "Outrage",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "twinstrike",
     "name": "One Two",
     "cost": 1,
     "kind": "hit",
     "text": "5 damage twice",
     "who": "robot",
     "n": 1,
     "of": "Twin Strike",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "ironwave",
     "name": "Shoulder In",
     "cost": 1,
     "kind": "hit",
     "text": "Block 5 and 5 damage",
     "who": "robot",
     "n": 1,
     "of": "Iron Wave",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "wreckingball",
     "name": "Wrecking Ball",
     "cost": 3,
     "kind": "hit",
     "text": "32 damage, next to you",
     "who": "robot",
     "n": 1,
     "of": "Bludgeon",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "cheapshot",
     "name": "Cheap Shot",
     "cost": 0,
     "kind": "hit",
     "text": "6 damage. A copy goes in your used pile",
     "who": "robot",
     "n": 1,
     "of": "Anger",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "barge",
     "name": "Barge Through",
     "cost": 1,
     "kind": "hit",
     "text": "Lose 1 health. 9 damage to every robot within 3",
     "who": "robots",
     "n": 3,
     "of": "Breakthrough",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "groundpound",
     "name": "Ground Pound",
     "cost": 1,
     "kind": "hit",
     "text": "4 damage to every robot within 3, and they take 50% more this round",
     "who": "robots",
     "n": 3,
     "of": "Thunderclap",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "allin",
     "name": "All In",
     "cost": 1,
     "kind": "hit",
     "text": "Lose 2 health. 15 damage",
     "who": "robot",
     "n": 1,
     "of": "Hemokinesis",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "takeapart",
     "name": "Take Apart",
     "cost": 1,
     "kind": "hit",
     "text": "8 damage. Twice if it already takes 50% more",
     "who": "robot",
     "n": 1,
     "of": "Dismantle",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "windup",
     "name": "Wind Up",
     "cost": 1,
     "kind": "hit",
     "text": "7 damage, then you hit for 3 more this round",
     "who": "robot",
     "n": 1,
     "of": "Setup Strike",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "hammerdown",
     "name": "Hammer Down",
     "cost": 1,
     "kind": "hit",
     "text": "10 damage, and 5 more each time you use it",
     "who": "robot",
     "n": 1,
     "of": "Rampage",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "lendarmor",
     "name": "Lend Armor",
     "cost": 0,
     "kind": "help",
     "text": "Lose 1 health. Give a friend block equal to your block. Once a fight",
     "who": "friend",
     "n": 6,
     "of": "Demonic Shield",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "fireup",
     "name": "Fire Up",
     "cost": 2,
     "kind": "help",
     "text": "A friend hits for 5 more, all fight",
     "who": "friend",
     "n": 6,
     "of": "Blaze",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "bigtarget",
     "name": "Big Target",
     "cost": 1,
     "kind": "help",
     "text": "All fight: robots hurt you 50% more, and your friends 50% less",
     "who": "",
     "n": 0,
     "of": "Tank",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "takehit",
     "name": "Take the Hit",
     "cost": 1,
     "kind": "help",
     "text": "Block 9. Attacks on one friend hit you instead this round",
     "who": "friend",
     "n": 6,
     "of": "Intercept",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "hotplating",
     "name": "Hot Plating",
     "cost": 2,
     "kind": "block",
     "text": "Block 12. Robots that hit you this round take 4",
     "who": "",
     "n": 0,
     "of": "Flame Barrier",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "powerup",
     "name": "Power Up",
     "cost": 1,
     "kind": "help",
     "text": "Your hits do 2 more for the whole fight",
     "who": "",
     "n": 0,
     "of": "Inflame",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "runhot",
     "name": "Run Hot",
     "cost": 0,
     "kind": "help",
     "text": "Lose 3 health, get 2 energy",
     "who": "",
     "n": 0,
     "of": "Bloodletting",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "thickplating",
     "name": "Thick Plating",
     "cost": 2,
     "kind": "block",
     "text": "Lose 2 health. Block 16",
     "who": "",
     "n": 0,
     "of": "Blood Wall",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "fortress",
     "name": "Fortress",
     "cost": 2,
     "kind": "block",
     "text": "Block 30. Once a fight",
     "who": "",
     "n": 0,
     "of": "Impervious",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "overhere",
     "name": "Over Here",
     "cost": 1,
     "kind": "block",
     "text": "Block 6. A robot takes 50% more this round",
     "who": "robot",
     "n": 4,
     "of": "Taunt",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "crackopen",
     "name": "Crack It Open",
     "cost": 1,
     "kind": "help",
     "text": "A robot takes 50% more for 3 rounds. Once a fight",
     "who": "robot",
     "n": 4,
     "of": "Tremble",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "widestance",
     "name": "Wide Stance",
     "cost": 1,
     "kind": "block",
     "text": "Block 5 for Dave and friends beside him",
     "who": "",
     "n": 0,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "rigkick",
     "name": "Rig Kick",
     "cost": 2,
     "kind": "hit",
     "text": "8 damage and shove 3",
     "who": "robot",
     "n": 1,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "payback",
     "name": "Payback",
     "cost": 1,
     "kind": "hit",
     "text": "6 damage, or 14 if he was hurt last round",
     "who": "robot",
     "n": 1,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "shove",
     "name": "Shove",
     "cost": 1,
     "kind": "help",
     "text": "Push whoever is beside you",
     "who": "anyone",
     "n": 1,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    }
   ]
  },
  "aaron": {
   "name": "Aaron",
   "cls": "Override",
   "hp": 32,
   "cards": [
    {
     "id": "zap",
     "name": "Zap Shot",
     "cost": 1,
     "kind": "hit",
     "text": "6 damage, up to 6 away",
     "who": "robot",
     "n": 6,
     "of": "Strike",
     "src": "basic",
     "copies": 3,
     "live": 3
    },
    {
     "id": "shield",
     "name": "Static Field",
     "cost": 1,
     "kind": "block",
     "text": "Block 5",
     "who": "",
     "n": 0,
     "of": "Defend",
     "src": "basic",
     "copies": 3,
     "live": 3
    },
    {
     "id": "dronestrike",
     "name": "Drone Strike",
     "cost": 1,
     "kind": "hit",
     "text": "7 damage, and a drone goes up",
     "who": "robot",
     "n": 6,
     "of": "Ball Lightning",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "laserpointer",
     "name": "Laser Pointer",
     "cost": 0,
     "kind": "hit",
     "text": "3 damage. It takes 50% more this round",
     "who": "robot",
     "n": 6,
     "of": "Beam Cell",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "coldsnap",
     "name": "Shield Drone",
     "cost": 1,
     "kind": "hit",
     "text": "6 damage, and a shield drone goes up",
     "who": "robot",
     "n": 6,
     "of": "Cold Snap",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "crash",
     "name": "System Crash",
     "cost": 3,
     "kind": "hit",
     "text": "26 damage. If that wrecks it, get 3 energy back",
     "who": "robot",
     "n": 6,
     "of": "Sunder",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "salvo",
     "name": "Full Salvo",
     "cost": 1,
     "kind": "hit",
     "text": "5 damage for each drone you have up",
     "who": "robot",
     "n": 6,
     "of": "Barrage",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "nailgun",
     "name": "Nail Gun",
     "cost": 1,
     "kind": "hit",
     "text": "4 damage, three times. A Clog goes in your used pile",
     "who": "robot",
     "n": 6,
     "of": "Gunk Up",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "chargedshot",
     "name": "Charged Shot",
     "cost": 1,
     "kind": "hit",
     "text": "11 damage. After this it costs 0",
     "who": "robot",
     "n": 6,
     "of": "Momentum Strike",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "focusedshot",
     "name": "Focused Shot",
     "cost": 1,
     "kind": "hit",
     "text": "9 damage. Your drones do 1 more this round",
     "who": "robot",
     "n": 6,
     "of": "Focused Strike",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "blindit",
     "name": "Blind It",
     "cost": 0,
     "kind": "hit",
     "text": "3 damage. If it’s about to attack, it hits 25% weaker",
     "who": "robot",
     "n": 6,
     "of": "Go for the Eyes",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "bigbeam",
     "name": "Big Beam",
     "cost": 2,
     "kind": "hit",
     "text": "24 damage to every robot within 5. Your drones do 3 less this round",
     "who": "robots",
     "n": 5,
     "of": "Hyperbeam",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "shieldlance",
     "name": "Shield Lance",
     "cost": 3,
     "kind": "hit",
     "text": "19 damage, and 3 shield drones go up",
     "who": "robot",
     "n": 6,
     "of": "Ice Lance",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "dronestorm",
     "name": "Drone Storm",
     "cost": 0,
     "kind": "hit",
     "text": "3 damage, then each spark drone hits it too",
     "who": "robot",
     "n": 6,
     "of": "Tesla Coil",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "surge",
     "name": "Energy Surge",
     "cost": 1,
     "kind": "help",
     "text": "All four of you get 2 energy, right now. Once a fight",
     "who": "",
     "n": 0,
     "of": "Energy Surge",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "powercell",
     "name": "Power Cell",
     "cost": 1,
     "kind": "help",
     "text": "A friend gets 1 more energy every round. Once a fight",
     "who": "friend",
     "n": 6,
     "of": "Ignition",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "shieldnet",
     "name": "Shield Net",
     "cost": 2,
     "kind": "help",
     "text": "2 shield drones up. This round they block for all of you",
     "who": "",
     "n": 0,
     "of": "Hibernate",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "freebies",
     "name": "Free Hits",
     "cost": 1,
     "kind": "help",
     "text": "All fight: everyone’s attacks that cost 0 do 3 more",
     "who": "",
     "n": 0,
     "of": "One for All",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "huddle",
     "name": "Huddle Up",
     "cost": 1,
     "kind": "help",
     "text": "All four of you draw 2 cards, right now. Once a fight",
     "who": "",
     "n": 0,
     "of": "Huddle Up",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "believe",
     "name": "Believe in You",
     "cost": 0,
     "kind": "help",
     "text": "A friend gets 2 energy, right now",
     "who": "friend",
     "n": 6,
     "of": "Believe in You",
     "src": "coop",
     "copies": 1,
     "live": 0
    },
    {
     "id": "doubletap",
     "name": "Burn Out",
     "cost": 1,
     "kind": "hit",
     "text": "Use up 1 drone: 8 damage twice, random robots",
     "who": "",
     "n": 0,
     "of": "Dualcast",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "battery",
     "name": "Spare Battery",
     "cost": 1,
     "kind": "block",
     "text": "Block 7. Next round you get 1 more energy",
     "who": "",
     "n": 0,
     "of": "Charge Battery",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "upgrade",
     "name": "Drone Upgrade",
     "cost": 1,
     "kind": "help",
     "text": "Drones hit for 1 more, all fight",
     "who": "",
     "n": 0,
     "of": "Defragment",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "glacier",
     "name": "Shield Wall",
     "cost": 2,
     "kind": "block",
     "text": "Block 6, and 2 shield drones go up",
     "who": "",
     "n": 0,
     "of": "Glacier",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "duckbehind",
     "name": "Duck Behind",
     "cost": 1,
     "kind": "block",
     "text": "Block 9",
     "who": "",
     "n": 0,
     "of": "Leap",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "headstart",
     "name": "Head Start",
     "cost": 0,
     "kind": "block",
     "text": "Block 10. Always in your first hand, once a fight",
     "who": "",
     "n": 0,
     "of": "Boot Sequence",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "quickshield",
     "name": "Quick Shield",
     "cost": 0,
     "kind": "block",
     "text": "Block 6. A dead card goes in your used pile",
     "who": "",
     "n": 0,
     "of": "Boost Away",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "static",
     "name": "Static Field",
     "cost": 1,
     "kind": "block",
     "text": "Block 5 for anyone within 3",
     "who": "friend",
     "n": 3,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "spark",
     "name": "Spark Drone",
     "cost": 1,
     "kind": "hit",
     "text": "Every round: 3 damage to the nearest robot",
     "who": "",
     "n": 0,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "guarddrone",
     "name": "Guard Drone",
     "cost": 1,
     "kind": "help",
     "text": "Every round: block 3 for the weakest friend",
     "who": "",
     "n": 0,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "rewire",
     "name": "Rewire",
     "cost": 1,
     "kind": "help",
     "text": "Turn a robot’s aim another way",
     "who": "robot",
     "n": 4,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "overload",
     "name": "Overload",
     "cost": 2,
     "kind": "hit",
     "text": "13 damage, up to 3 away",
     "who": "robot",
     "n": 3,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    }
   ]
  },
  "chris": {
   "name": "Chris",
   "cls": "Tracker",
   "hp": 36,
   "cards": [
    {
     "id": "rifle",
     "name": "Rifle Shot",
     "cost": 1,
     "kind": "hit",
     "text": "6 damage, up to 9 away",
     "who": "robot",
     "n": 9,
     "of": "Strike",
     "src": "basic",
     "copies": 3,
     "live": 3
    },
    {
     "id": "digin",
     "name": "Dig In",
     "cost": 1,
     "kind": "block",
     "text": "Block 5",
     "who": "",
     "n": 0,
     "of": "Defend",
     "src": "basic",
     "copies": 3,
     "live": 3
    },
    {
     "id": "jam",
     "name": "Jam",
     "cost": 0,
     "kind": "hit",
     "text": "3 damage. Its next hit is 25% weaker",
     "who": "robot",
     "n": 9,
     "of": "Neutralize",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "biggame",
     "name": "Big Game Shot",
     "cost": 2,
     "kind": "hit",
     "text": "15 damage. Next round you get 2 more cards",
     "who": "robot",
     "n": 9,
     "of": "Predator",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "scatter",
     "name": "Scatter Shot",
     "cost": 1,
     "kind": "hit",
     "text": "4 damage twice to every robot within 4",
     "who": "robots",
     "n": 4,
     "of": "Dagger Spray",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "virusround",
     "name": "Virus Round",
     "cost": 1,
     "kind": "hit",
     "text": "6 damage and 3 virus",
     "who": "robot",
     "n": 7,
     "of": "Poisoned Stab",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "quickshot",
     "name": "Quick Shot",
     "cost": 0,
     "kind": "hit",
     "text": "6 damage",
     "who": "robot",
     "n": 7,
     "of": "Slice",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "legshot",
     "name": "Leg Shot",
     "cost": 1,
     "kind": "hit",
     "text": "8 damage. It hits 25% weaker this round",
     "who": "robot",
     "n": 7,
     "of": "Sucker Punch",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "firstshot",
     "name": "First Shot",
     "cost": 0,
     "kind": "hit",
     "text": "11 damage. Always in your first hand, once a fight",
     "who": "robot",
     "n": 7,
     "of": "Backstab",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "markedshot",
     "name": "Marked Shot",
     "cost": 0,
     "kind": "hit",
     "text": "10 damage, and it takes 50% more this round. Always in your first hand, once a fight",
     "who": "robot",
     "n": 7,
     "of": "Assassinate",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "shootscoot",
     "name": "Shoot and Scoot",
     "cost": 2,
     "kind": "hit",
     "text": "Block 10 and 10 damage",
     "who": "robot",
     "n": 7,
     "of": "Dash",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "spreadshot",
     "name": "Spread Shot",
     "cost": 1,
     "kind": "hit",
     "text": "7 damage to every robot within 5",
     "who": "robots",
     "n": 5,
     "of": "Flick-Flack",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "knivesall",
     "name": "Knives for All",
     "cost": 2,
     "kind": "help",
     "text": "All four of you get 2 free throwing knives, right now",
     "who": "",
     "n": 0,
     "of": "Blade Symphony",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "toxictips",
     "name": "Toxic Tips",
     "cost": 0,
     "kind": "help",
     "text": "This round, a friend’s hits also give 3 virus",
     "who": "friend",
     "n": 6,
     "of": "Concoct",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "smoke",
     "name": "Smoke Cover",
     "cost": 0,
     "kind": "help",
     "text": "This round, a friend’s blocks give 6 more. Stays in your hand until used",
     "who": "friend",
     "n": 6,
     "of": "Fade",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "flanking",
     "name": "Flanking",
     "cost": 2,
     "kind": "help",
     "text": "This round, a robot takes double from everyone else’s attacks",
     "who": "robot",
     "n": 9,
     "of": "Flanking",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "lurker",
     "name": "Lurker",
     "cost": 2,
     "kind": "help",
     "text": "All fight: you get 1 block each time a friend attacks",
     "who": "",
     "n": 0,
     "of": "Sneaky",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "virus",
     "name": "Virus Dart",
     "cost": 1,
     "kind": "hit",
     "text": "5 damage before it acts, then 4, 3, 2, 1",
     "who": "robot",
     "n": 7,
     "of": "Deadly Poison",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "lowkick",
     "name": "Low Kick",
     "cost": 2,
     "kind": "block",
     "text": "Block 11. A robot beside you hits 25% weaker for 2 rounds",
     "who": "robot",
     "n": 1,
     "of": "Leg Sweep",
     "src": "solo",
     "copies": 1,
     "live": 1
    },
    {
     "id": "quickfeet",
     "name": "Quick Feet",
     "cost": 1,
     "kind": "help",
     "text": "Your blocks give 2 more for the whole fight",
     "who": "",
     "n": 0,
     "of": "Footwork",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "leaky",
     "name": "Leaky Virus",
     "cost": 1,
     "kind": "hit",
     "text": "Every new round, all robots get 2 virus",
     "who": "",
     "n": 0,
     "of": "Noxious Fumes",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "duck",
     "name": "Duck",
     "cost": 0,
     "kind": "block",
     "text": "Block 4",
     "who": "",
     "n": 0,
     "of": "Deflect",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "virusbomb",
     "name": "Virus Bomb",
     "cost": 2,
     "kind": "hit",
     "text": "7 virus. Stays in your hand until used",
     "who": "robot",
     "n": 7,
     "of": "Snakebite",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "smokealarm",
     "name": "Smoke Alarm",
     "cost": 1,
     "kind": "help",
     "text": "Every robot hits for 6 less this round. Once a fight",
     "who": "robots",
     "n": 99,
     "of": "Piercing Wail",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "viruscloud",
     "name": "Virus Cloud",
     "cost": 2,
     "kind": "hit",
     "text": "Every robot gets 4 virus and hits 25% weaker this round",
     "who": "robots",
     "n": 99,
     "of": "Haze",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "dropprone",
     "name": "Dig In",
     "cost": 1,
     "kind": "block",
     "text": "Block 5 for Chris or a friend beside him",
     "who": "friend",
     "n": 1,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "tag",
     "name": "Tag",
     "cost": 0,
     "kind": "help",
     "text": "Target takes half again as much this round",
     "who": "robot",
     "n": 5,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "snare",
     "name": "Snare",
     "cost": 1,
     "kind": "hit",
     "text": "Trap a square: 10 damage and it stops there",
     "who": "spot",
     "n": 3,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "knives",
     "name": "Throwing Knives",
     "cost": 1,
     "kind": "hit",
     "text": "4 damage twice, up to 2 away",
     "who": "robot",
     "n": 2,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    }
   ]
  },
  "marc": {
   "name": "Marc",
   "cls": "Anchor",
   "hp": 40,
   "cards": [
    {
     "id": "jab",
     "name": "Metal Jab",
     "cost": 1,
     "kind": "hit",
     "text": "6 damage, next to you",
     "who": "robot",
     "n": 1,
     "of": "Strike",
     "src": "basic",
     "copies": 3,
     "live": 3
    },
    {
     "id": "guard",
     "name": "Guard Up",
     "cost": 1,
     "kind": "block",
     "text": "Block 5",
     "who": "",
     "n": 0,
     "of": "Defend",
     "src": "basic",
     "copies": 3,
     "live": 3
    },
    {
     "id": "gangup",
     "name": "Gang Up",
     "cost": 1,
     "kind": "hit",
     "text": "5 damage, and 5 more for each time a friend attacked it this round",
     "who": "robot",
     "n": 1,
     "of": "Gang Up",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "tagteam",
     "name": "Tag Team",
     "cost": 2,
     "kind": "hit",
     "text": "11 damage. The next attack a friend plays on it happens twice",
     "who": "robot",
     "n": 1,
     "of": "Tag Team",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "theball",
     "name": "The Ball",
     "cost": 1,
     "kind": "hit",
     "text": "10 damage. Then it goes to a random friend and does 10 more next time",
     "who": "robot",
     "n": 5,
     "of": "The Ball",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "knockdown",
     "name": "Knockdown",
     "cost": 3,
     "kind": "hit",
     "text": "10 damage. This round it takes double from everyone else",
     "who": "robot",
     "n": 1,
     "of": "Knockdown",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "fistsup",
     "name": "Fists Up",
     "cost": 1,
     "kind": "hit",
     "text": "7 damage. Block as much as it does",
     "who": "robot",
     "n": 1,
     "of": "Fisticuffs",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "haymaker",
     "name": "Haymaker",
     "cost": 1,
     "kind": "hit",
     "text": "14 damage",
     "who": "robot",
     "n": 1,
     "of": "Ultimate Strike",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "followthrough",
     "name": "Follow Through",
     "cost": 0,
     "kind": "hit",
     "text": "8 damage. Every other robot within 4 takes as much",
     "who": "robot",
     "n": 1,
     "of": "Omnislice",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "bigentrance",
     "name": "Big Entrance",
     "cost": 0,
     "kind": "hit",
     "text": "11 damage to every robot within 4. Always in your first hand, once a fight",
     "who": "robots",
     "n": 4,
     "of": "Dramatic Entrance",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "pileon",
     "name": "Pile On",
     "cost": 1,
     "kind": "hit",
     "text": "10 damage, and 5 more for each bad thing on it (takes more, hits weaker, virus)",
     "who": "robot",
     "n": 1,
     "of": "Rend",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "boomerang",
     "name": "Boomerang",
     "cost": 1,
     "kind": "hit",
     "text": "11 damage, up to 4 away. Back in your hand next round",
     "who": "robot",
     "n": 4,
     "of": "Thrumming Hatchet",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "bola",
     "name": "Bola",
     "cost": 0,
     "kind": "hit",
     "text": "3 damage, up to 4 away. Back in your hand next round",
     "who": "robot",
     "n": 4,
     "of": "Bolas",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "lift",
     "name": "Lift",
     "cost": 1,
     "kind": "help",
     "text": "Give a friend block 11",
     "who": "friend",
     "n": 6,
     "of": "Lift",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "rally",
     "name": "Rally",
     "cost": 2,
     "kind": "block",
     "text": "Block 12 for all four of you",
     "who": "",
     "n": 0,
     "of": "Rally",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "beacon",
     "name": "Beacon of Hope",
     "cost": 2,
     "kind": "help",
     "text": "All fight: when you get block on your turn, friends get half as much",
     "who": "",
     "n": 0,
     "of": "Beacon of Hope",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "coordinate",
     "name": "Coordinate",
     "cost": 1,
     "kind": "help",
     "text": "This round, a friend hits for 5 more",
     "who": "friend",
     "n": 6,
     "of": "Coordinate",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "mimic",
     "name": "Mimic",
     "cost": 1,
     "kind": "help",
     "text": "Get block equal to a friend’s block. Once a fight",
     "who": "friend",
     "n": 6,
     "of": "Mimic",
     "src": "coop",
     "copies": 1,
     "live": 1
    },
    {
     "id": "believe",
     "name": "Believe in You",
     "cost": 0,
     "kind": "help",
     "text": "A friend gets 2 energy, right now",
     "who": "friend",
     "n": 6,
     "of": "Believe in You",
     "src": "coop",
     "copies": 1,
     "live": 0
    },
    {
     "id": "huddle",
     "name": "Huddle Up",
     "cost": 1,
     "kind": "help",
     "text": "All four of you draw 2 cards, right now. Once a fight",
     "who": "",
     "n": 0,
     "of": "Huddle Up",
     "src": "coop",
     "copies": 1,
     "live": 0
    },
    {
     "id": "takehit",
     "name": "Take the Hit",
     "cost": 1,
     "kind": "help",
     "text": "Block 9. Attacks on one friend hit you instead this round",
     "who": "friend",
     "n": 6,
     "of": "Intercept",
     "src": "coop",
     "copies": 1,
     "live": 0
    },
    {
     "id": "bracehard",
     "name": "Brace Hard",
     "cost": 1,
     "kind": "block",
     "text": "Block 11",
     "who": "",
     "n": 0,
     "of": "Ultimate Defend",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "shockwave",
     "name": "Shock Wave",
     "cost": 2,
     "kind": "help",
     "text": "For 3 rounds, every robot takes 50% more and hits 25% weaker. Once a fight",
     "who": "robots",
     "n": 99,
     "of": "Shockwave",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "cutpower",
     "name": "Cut the Power",
     "cost": 0,
     "kind": "help",
     "text": "A robot hits for 9 less this round. Once a fight",
     "who": "robot",
     "n": 6,
     "of": "Dark Shackles",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "warmup",
     "name": "Warm Up",
     "cost": 1,
     "kind": "help",
     "text": "All fight: you hit for 1 more and block 1 more",
     "who": "",
     "n": 0,
     "of": "Prowess",
     "src": "solo",
     "copies": 1,
     "live": 0
    },
    {
     "id": "coverme",
     "name": "Got You",
     "cost": 1,
     "kind": "block",
     "text": "Block 5 for anyone within 3",
     "who": "friend",
     "n": 3,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "steady",
     "name": "Calm Mode",
     "cost": 1,
     "kind": "block",
     "text": "Block 4. Friends within 2 hit for 2 more",
     "who": "",
     "n": 0,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "overclock",
     "name": "Overclock",
     "cost": 1,
     "kind": "help",
     "text": "Deal and take double. From Calm: 2 energy",
     "who": "",
     "n": 0,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "swap",
     "name": "Trade Places",
     "cost": 1,
     "kind": "help",
     "text": "Swap with a friend within 4, even a grabbed one",
     "who": "friend",
     "n": 4,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    },
    {
     "id": "moveout",
     "name": "Move Out",
     "cost": 1,
     "kind": "help",
     "text": "A friend within 4 walks 2 more squares",
     "who": "friend",
     "n": 4,
     "of": "",
     "src": "old",
     "copies": 1,
     "live": 0
    }
   ]
  }
 },
 "bodies": {
  "hauler": {
   "walk": 4,
   "kinds": [
    {
     "id": "hauler",
     "name": "Hauler",
     "of": "Mawler",
     "hp": [
      72,
      72
     ],
     "order": "First Double ram, then random, never the same one twice in a row. Horn only once.",
     "acts": [
      {
       "name": "Double ram",
       "of": "Claw",
       "dmg": 4,
       "times": 2
      },
      {
       "name": "Big ram",
       "of": "Rip and Tear",
       "dmg": 14
      },
      {
       "name": "Horn",
       "of": "Roar",
       "txt": "all four of you take 50% more damage for 3 rounds."
      }
     ]
    },
    {
     "id": "loader",
     "name": "Loader",
     "of": "Nibbit",
     "hp": [
      42,
      46
     ],
     "order": "In this order, over and over.",
     "acts": [
      {
       "name": "Rev up",
       "of": "Hiss",
       "str": 2,
       "txt": "hits 2 harder from now on."
      },
      {
       "name": "Ram",
       "of": "Butt",
       "dmg": 12
      },
      {
       "name": "Guarded ram",
       "of": "Slice",
       "dmg": 6,
       "block": 5
      }
     ]
    }
   ]
  },
  "trimmer": {
   "walk": 4,
   "kinds": [
    {
     "id": "trimmer",
     "name": "Trimmer",
     "of": "Byrdonis",
     "hp": [
      81,
      84
     ],
     "grows": 1,
     "order": "In this order, over and over.",
     "acts": [
      {
       "name": "Big cut",
       "of": "Swoop",
       "dmg": 17
      },
      {
       "name": "Three nicks",
       "of": "Peck",
       "dmg": 3,
       "times": 3
      }
     ]
    },
    {
     "id": "slicer",
     "name": "Slicer",
     "of": "Seapunk",
     "hp": [
      44,
      46
     ],
     "order": "In this order, over and over.",
     "acts": [
      {
       "name": "Cut",
       "of": "Sea Kick",
       "dmg": 11
      },
      {
       "name": "Four nicks",
       "of": "Spinning Kick",
       "dmg": 2,
       "times": 4
      },
      {
       "name": "Sharpen",
       "of": "Bubble Burp",
       "block": 7,
       "str": 1,
       "txt": "blocks 7 and hits 1 harder from now on."
      }
     ]
    }
   ]
  },
  "grabber": {
   "walk": 5,
   "kinds": [
    {
     "id": "grabber",
     "name": "Grabber",
     "of": "Vine Shambler",
     "hp": [
      61,
      61
     ],
     "order": "In this order, over and over.",
     "acts": [
      {
       "name": "Two punches",
       "of": "Swipe",
       "dmg": 6,
       "times": 2
      },
      {
       "name": "Pin arms",
       "of": "Grasping Vines",
       "dmg": 8,
       "pin": 1
      },
      {
       "name": "Crush",
       "of": "Chomp",
       "dmg": 16
      }
     ]
    },
    {
     "id": "crusher",
     "name": "Crusher",
     "of": "Cubex Construct",
     "hp": [
      65,
      65
     ],
     "shrug": 1,
     "order": "In this order, then back to Crush.",
     "acts": [
      {
       "name": "Charge up",
       "of": "Charge Up",
       "str": 2,
       "txt": "hits 2 harder from now on."
      },
      {
       "name": "Crush",
       "of": "Repeater Blast",
       "dmg": 7,
       "str": 2
      },
      {
       "name": "Crush again",
       "of": "Repeater Blast",
       "dmg": 7,
       "str": 2
      },
      {
       "name": "Two punches",
       "of": "Expel",
       "dmg": 5,
       "times": 2
      }
     ]
    }
   ]
  },
  "leaper": {
   "walk": 3,
   "kinds": [
    {
     "id": "leaper",
     "name": "Leaper",
     "of": "Toadpole",
     "hp": [
      21,
      25
     ],
     "order": "In this order, over and over.",
     "acts": [
      {
       "name": "Pounce",
       "of": "Whirl",
       "dmg": 7
      },
      {
       "name": "Spikes out",
       "of": "Spiken",
       "txt": "from now on, every hit on it hurts you for 2."
      },
      {
       "name": "Three pounces",
       "of": "Spike Spit",
       "dmg": 3,
       "times": 3
      }
     ]
    },
    {
     "id": "scrapper",
     "name": "Scrapper",
     "of": "Corpse Slug",
     "hp": [
      25,
      27
     ],
     "eats": 4,
     "order": "In this order, over and over.",
     "acts": [
      {
       "name": "Double pounce",
       "of": "Whip Slap",
       "dmg": 3,
       "times": 2
      },
      {
       "name": "Pounce",
       "of": "Glomp",
       "dmg": 8
      },
      {
       "name": "Oil spray",
       "of": "Goop",
       "txt": "all four of you block 25% less for 2 rounds."
      }
     ]
    }
   ]
  }
 }
};
