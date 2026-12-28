baseStatFile = "simonJester";
overrideTitle = "Simon Jester";
// Wizard Engine Settings
wizardDecks = 2;
scoringModel = "buildKASpider";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 14;
tableauShape = "trapeRev";
tableauDepth = 0;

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
