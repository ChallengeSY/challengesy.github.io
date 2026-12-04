var baseStatFile = "skyscraper";
// Wizard Engine Settings
wizardDecks = 3;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 12;

tableauStructure = [4,6,8,10,12,32,32,12,10,8,6,4];
tableauWidth = tableauStructure.length;
tableauShape = "rectCust";
tableauDepth = Math.max(...tableauStructure);

tableauBuilding = "downSuit";
tableauMovement = "builds";
emptyPileRefills = "finalRank";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 12;
prefilledReserve = 0;
deckCost = 156;

function mutateSetup() {
	firstFoundation = parseInt(document.getElementById("home0").style.top);
	var screenColumns = 12;
	
	if (window.innerWidth) {
		var screenWidth = window.innerWidth - 20;
		
		screenColumns = Math.floor(screenWidth / COLUMN_WIDTH);
	}
	
	for (var y = 0; y < 156; y++) {
		for (var x = 0; x < 12; x++) {
			if (y > 50) {
				reposElement("x"+x+"y"+y,-1,-1);
			} else if (firstFoundation > 0 && screenColumns >= 15) {
				reposElement("x"+x+"y"+y,x*COLUMN_WIDTH,140+FANNING_Y*y);
			}
		}
	}
	
	for (var h = 0; h < 12; h++) {
		if (screenColumns >= 15) {
			reposElement("home"+h,((h % 3)+12)*COLUMN_WIDTH,Math.floor(h/3)*140);
		}	
	}
}
