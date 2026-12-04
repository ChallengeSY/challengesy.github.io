baseStatFile = "wish";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "pairSameRank";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 8;
tableauShape = "rect";
tableauDepth = 4;

tableauBuilding = "none";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 1;
downturnDepth = [3];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 52;

// Some ranks are omitted to facilitate the simplified gameplay
excludeRanks = ["2", "3", "4", "5", "6"];

function mutateSetup() {
	maxScore = 32;
}
