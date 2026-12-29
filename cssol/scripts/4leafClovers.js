baseStatFile = "4leafClovers";
overrideTitle = "Four Leaf Clovers";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpAnySuit";
setBaseRank("Ace");
startingCards = 0;
allowFoundationWrapping = true;
foundationPiles = 1;

tableauStructure = null;
tableauWidth = 13;
tableauShape = "rect";
tableauDepth = 4;

tableauBuilding = "dnUpAnySuit";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];
allowTableauWrapping = true;

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 52;

function mutateSetup() {
	reposElement("home0",COLUMN_WIDTH*6,0);
}
