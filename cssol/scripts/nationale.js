baseStatFile = "nationale";
// Wizard Engine Settings
wizardDecks = 2;
scoringModel = "halfNhalfSuit";
setBaseRank("Ace");
startingCards = 8;

tableauStructure = null;
tableauWidth = 12;
tableauShape = "rect";
tableauDepth = 8;

tableauBuilding = "dnUpSuit";
tableauMovement = "oneCard";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [0];
allowTableauWrapping = true;

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 104;

function mutateSetup() {
	for (var h = 0; h < 8; h++) {
		reposElement("home"+h,COLUMN_WIDTH*(h+2),0);
	}
}
