baseStatFile = "swissPat";
overrideTitle = "Swiss Patience";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("2");
startingCards = 0;

tableauStructure = [1,2,3,4,5,4,3,2,1];
tableauWidth = tableauStructure.length;
tableauShape = "rectCust";
tableauDepth = Math.max(...tableauStructure);

tableauBuilding = "downColorAlt";
tableauMovement = "builds";
emptyPileRefills = "finalRank";
emptyAutoRefills = 0;
downturnDepth = [9];

stockDealTo = 2;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 25;
