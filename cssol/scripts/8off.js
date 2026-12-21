baseStatFile = "8off";
overrideTitle = "Eight Off Solitaire";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 8;
tableauShape = "rect";
tableauDepth = 6;

tableauBuilding = "downSuit";
tableauMovement = "oneCard";
emptyPileRefills = "finalRank";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 1;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 8;
prefilledReserve = 4;
deckCost = 52;

function mutateSetup() {
	firstFoundation = parseInt(document.getElementById("home0").style.top);
	var screenColumns = 8;
	
	if (window.innerWidth) {
		var screenWidth = window.innerWidth - 20;
		
		screenColumns = Math.floor(screenWidth / COLUMN_WIDTH);
	}
	
	if (screenColumns >= 9) {
		for (var h = 0; h < 4; h++) {
			reposElement("home"+h,8*COLUMN_WIDTH,140*h);
		}
	
		for (var y = 0; y < 52; y++) {
			for (var x = 0; x < 8; x++) {
				if (y > 14) {
					reposElement("x"+x+"y"+y,-1,-1);
				} else if (firstFoundation > 0 && screenColumns < 12) {
					reposElement("x"+x+"y"+y,x*COLUMN_WIDTH,140+FANNING_Y*y);
				}
			}
		}
	}
}
