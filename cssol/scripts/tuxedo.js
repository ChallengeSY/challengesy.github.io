baseStatFile = "tuxedo";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = [8,7,7,8,7,7,8];
tableauWidth = tableauStructure.length;
tableauShape = "rectCust";
tableauDepth = Math.max(...tableauStructure);

tableauBuilding = "downSuit";
tableauMovement = "builds";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 1;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 7;
prefilledReserve = 0;
deckCost = 52;

function mutateSetup() {
	firstFoundation = parseInt(document.getElementById("home0").style.top);
	var screenColumns = 12;
	
	if (firstFoundation > 0) {
		for (var y = 0; y < 52; y++) {
			for (var x = 0; x < 7; x++) {
				if (y > 20) {
					reposElement("x"+x+"y"+y,-1,-1);
				} else {
					reposElement("x"+x+"y"+y,x*COLUMN_WIDTH,140+FANNING_Y*y);
				}
			}
		}
	}
	
	for (var h = 0; h < 4; h++) {
		reposElement("home"+h,7*COLUMN_WIDTH,140*h);
	}
}
