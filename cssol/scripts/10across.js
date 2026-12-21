baseStatFile = "10across";
overrideTitle = "Ten Across Solitaire";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "noneScoreSpider";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 10;
tableauShape = "rect";
tableauDepth = 5;

tableauBuilding = "downSuit";
tableauMovement = "yukonStyle";
emptyPileRefills = "finalRank";
emptyAutoRefills = 0;
downturnDepth = [0,1,2,3,4,4,3,2,1,0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 2;
prefilledReserve = 2;
deckCost = 52;

function mutateSetup() {
	reposElement("open0",COLUMN_WIDTH*4,0);
	reposElement("open1",COLUMN_WIDTH*5,0);
}
