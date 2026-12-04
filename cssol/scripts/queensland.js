baseStatFile = "queensland";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = [5,6,7,7,8,9,10];
tableauWidth = tableauStructure.length;
tableauShape = "rectCust";
tableauDepth = Math.max(...tableauStructure);

tableauBuilding = "downSuit";
tableauMovement = "yukonStyle";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [0,1,2,3,4,5,6];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 52;
