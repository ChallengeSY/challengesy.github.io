baseStatFile = "bakers13";
overrideTitle = "Baker's Dozen Solitaire";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 13;
tableauShape = "rect";
tableauDepth = 4;

tableauBuilding = "downAnySuit";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 52;

forceFinalBottom = true;

function mutateSetup() {
	for (var h = 0; h < 4; h++) {
		reposElement("home"+h,COLUMN_WIDTH*(h+4.5),0);
	}
}
