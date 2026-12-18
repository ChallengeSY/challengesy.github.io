var baseStatFile = "snake";
// Wizard Engine Settings
wizardDecks = 2;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 8;

tableauStructure = null;
tableauWidth = 9;
tableauShape = "finalSeams";
tableauDepth = 104;

tableauBuilding = "downColorAlt";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 7;
prefilledReserve = 0;
deckCost = 104;

function mutateSetup() {
	firstFoundation = parseInt(document.getElementById("home0").style.top);
	
	if (firstFoundation <= 0) {
		for (var h = 0; h < 8; h++) {
			if (h < 7) {
				reposElement("open"+h,(h+1)*COLUMN_WIDTH,0);
			}
			
			reposElement("home"+h,((h % 2)+9)*COLUMN_WIDTH,Math.floor(h/2)*140);
		}
	}
}
