baseStatFile = "simonJester";
overrideTitle = "Simon Jester";
// Wizard Engine Settings
wizardDecks = 2;
scoringModel = "buildKASpider";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = [13,13,12,11,10,9,8,7,6,5,4,3,2,1];
tableauWidth = tableauStructure.length;
tableauShape = "rectCust";
tableauDepth = Math.max(...tableauStructure);

tableauBuilding = "downAnySuit";
tableauMovement = "spiderStyle";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 1;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 104;

function mutateSetup() {
	for (var h = 0; h < 8; h++) {
		reposElement("home"+h,COLUMN_WIDTH*(h+3),0);
	}
}
