baseStatFile = "block10";
overrideTitle = "Block Ten Solitaire";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "pairAdd10butSelf";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 9;
tableauShape = "rect";
tableauDepth = 1;

tableauBuilding = "none";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 1;
downturnDepth = [0];

stockDealTo = -1;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 9;

function mutateSetup() {
	for (a = 0; a < 9; a++) {
		reposElement("x"+a+"y0",(a%3+2)*COLUMN_WIDTH,Math.floor(a/3)*140);
	}
}
