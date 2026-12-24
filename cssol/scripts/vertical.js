baseStatFile = "vertical";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "pairSameRank";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = [6,6,6,7,6,6,6];
tableauWidth = tableauStructure.length;
tableauShape = "rectCust";
tableauDepth = Math.max(...tableauStructure);

tableauBuilding = "none";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 9;
deckCost = 52;
