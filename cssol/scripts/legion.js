baseStatFile = "legion";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = [1,3,5,7,7,5,3,1];
tableauWidth = tableauStructure.length;
tableauShape = "rectCust";
tableauDepth = Math.max(...tableauStructure);

tableauBuilding = "downColorAlt";
tableauMovement = "builds";
emptyPileRefills = "finalRank";
emptyAutoRefills = 0;
downturnDepth = [6];
downturnPattern = "even";

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 32;
