var baseStatFile = "gate";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 8;
tableauShape = "rect";
tableauDepth = 1;

tableauBuilding = "downColorAlt";
tableauMovement = "builds";
emptyPileRefills = "none";
emptyAutoRefills = -1;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
reserveStacked = [0,5];
prefilledReserve = 10;
reserveFacedown = false;
deckCost = 18;

reverseRender = true;

function customRender() {
	if (solGame.reserveSlot[0] || solGame.reserveSlot[5]) {
		emptyAutoRefills = -1;
	} else {
		emptyAutoRefills = 1;
	}
}

function mutateSetup() {
	for (var d = 0; d < 12; d++) {
		reposElement("stock"+d,2*COLUMN_WIDTH+d,d);
	}
	
	for (var w = 0; w < 52; w++) {
		reposElement("waste"+w,3*COLUMN_WIDTH+Math.floor(w/3),Math.floor(w/3));
	}
	
	for (var h = 0; h < 4; h++) {
		reposElement("home"+h,(4+h)*COLUMN_WIDTH,0);
	}
	
	
	for (var r = 0; r < 10; r++) {
		if (r < 5) {
			reposElement("open"+r,FANNING_X*r,0);
		} else {
			reposElement("open"+r,COLUMN_WIDTH*8+FANNING_X*(r-5),0);
		}
	}
	
	for (var y = 0; y < 52; y++) {
		for (var x = 0; x < 8; x++) {
			if (y >= 13) {
				reposElement("x"+x+"y"+y,-1,-1);
			} else {
				reposElement("x"+x+"y"+y,COLUMN_WIDTH*(x+1),150+FANNING_Y*y);
			}
		}
	}
}
