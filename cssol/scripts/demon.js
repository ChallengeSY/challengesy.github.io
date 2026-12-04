var baseStatFile = "demon";
// Wizard Engine Settings
wizardDecks = 2;
scoringModel = "buildUpSuit";
setBaseRank("");
allowAnyBaseRank = true;
startingCards = 1;

tableauStructure = null;
tableauWidth = 8;
tableauShape = "rect";
tableauDepth = 1;

tableauBuilding = "downColorAlt";
tableauMovement = "builds";
emptyPileRefills = "anyCard";
emptyAutoRefills = -1;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 3;
maxRedeals = -1;
maxReserve = 0;
reserveStacked = [0];
prefilledReserve = 40;
reserveFacedown = true;
deckCost = 49;

function mutateSetup() {
	for (var h = 0; h < 8; h++) {
		reposElement("home"+h,(3+h)*COLUMN_WIDTH,0);
	}
	
	for (var r = 0; r < 40; r++) {
		reposElement("open"+r,0.5*COLUMN_WIDTH,150+14*r);
	}
	
	for (var y = 0; y < 104; y++) {
		for (var x = 0; x < 8; x++) {
			if (y >= 13) {
				reposElement("x"+x+"y"+y,-1,-1);
			} else {
				reposElement("x"+x+"y"+y,COLUMN_WIDTH*(x+2.5),150+FANNING_Y*y);
			}
		}
	}
}
