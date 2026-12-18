baseStatFile = "mississippi";
// Wizard Engine Settings
wizardDecks = 2;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 7;
tableauShape = "trape";
tableauDepth = 0;

tableauBuilding = "downColorAlt";
tableauMovement = "yukonStyle";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [6];

stockDealTo = 2;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 28;

function mutateSetup() {
	for (var y = 0; y < 104; y++) {
		for (var x = 0; x < 7; x++) {
			reposElement("x"+x+"y"+y,x*COLUMN_WIDTH,140+FANNING_Y*y);
		}
	}
	
	for (var z = 0; z < 19; z++) {
		reposElement("stock"+z,COLUMN_WIDTH*7+z,140+z);
	}
	
	for (var h = 0; h < 8; h++) {
		reposElement("home"+h,COLUMN_WIDTH*h,0);
	}
}
