baseStatFile = "parallel15";
overrideTitle = "Parallel XV";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "pairAdd15";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 8;
tableauShape = "parallel";
tableauDepth = 4;

tableauBuilding = "none";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [3];
downturnPattern = "odd";
useJokers = [1, 1];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 32;

reverseRender = true;

function customRender() {
	/*
	 * Aces are useless in the stock pile, so we silently cut them and replace them with other cards
	 * ... unless/until the stock pile runs out.
	 */
	while (solGame.wasteSize >= 0 && solGame.stockRemain > 0 && solGame.stockPile[solGame.wasteSize].rank == "Ace") {
		deleteEntry();
		solGame.wasteSize++;
		solGame.stockRemain--;
	}
}
