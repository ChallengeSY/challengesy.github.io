baseStatFile = "helsinki";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "pairAdd13";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 10;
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
deckCost = 10;

function mutateSetup() {
	for (a = 0; a < 10; a++) {
		reposElement("x"+a+"y0",(a%5+2)*COLUMN_WIDTH,Math.floor(a/5)*140);
	}
}
