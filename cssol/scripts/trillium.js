baseStatFile = "trillium";
// Wizard Engine Settings
wizardDecks = 2;
scoringModel = "noneScoreSpider";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 13;
tableauShape = "rect";
tableauDepth = 4;

tableauBuilding = "downColorAlt";
tableauMovement = "builds";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [3];
downturnPattern = "odd";

stockDealTo = 2;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 52;

function mutateSetup() {
	for (var d = 0; d < 14; d++) {
		reposElement("stock"+d,13*COLUMN_WIDTH+d,d);
	}
	
	for (var y = 0; y < 104; y++) {
		for (var x = 0; x < 13; x++) {
			reposElement("x"+x+"y"+y,x*COLUMN_WIDTH,FANNING_Y*y);
		}
	}
}
