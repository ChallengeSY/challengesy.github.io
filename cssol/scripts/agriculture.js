baseStatFile = "agriculture";
// Wizard Engine Settings
wizardDecks = 3;
scoringModel = "halfNhalfColorAlt";
setBaseRank("");
allowAnyBaseRank = true;
startingCards = 1;

tableauStructure = null;
tableauWidth = 11;
tableauShape = "rect";
tableauDepth = 1;

tableauBuilding = "dnUpColorAlt";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 1;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
reserveStacked = [0];
prefilledReserve = 17;
reserveTerrace = true;
deckCost = 29;

function mutateSetup() {
	for (var r = 0; r < 18; r++) {
		reposElement("open"+r,COLUMN_WIDTH*3+r*FANNING_X,0);
	}
	
	for (var y = 0; y < 156; y++) {
		for (var x = 0; x < 11; x++) {
			if (y > 13) {
				reposElement("x"+x+"y"+y,-1,-1);
			} else if (screenColumns >= 12 && screenColumns < 17) {
				reposElement("x"+x+"y"+y,x*COLUMN_WIDTH,150+FANNING_Y*y);
			}
		}
	}
	
	if (screenColumns >= 12) {
		for (var h = 0; h < 12; h++) {
			reposElement("home"+h,((h % 3)+11)*COLUMN_WIDTH,Math.floor(h/3)*140);
		}
	}
}
