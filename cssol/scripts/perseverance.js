var baseStatFile;
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 4;

tableauStructure = null;
tableauWidth = 12;
tableauShape = "rect";
tableauDepth = 4;

tableauBuilding = "dnUpSuit";
tableauMovement = "builds";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 2;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 52;

function customRender() {
	if (solGame.difficulty == 3) {
		solGame.redeals = 0;
		
		for (var x = 0; x < 12; x++) {
			if (solGame.height[x] > 3 || (solGame.height[x] < 3 && solGame.tableau[x+1][0])) {
				solGame.redeals = Infinity;
				break;
			}
		}
		
		var findObj = document.getElementById("stock0");
		if (findObj) {
			findObj.innerHTML = emptyStockPile();

			var tooltip = "Stock: " + solGame.stockRemain;
			if (solGame.redeals == Infinity) {
				tooltip += " \nRedeals: Endless";
			} else {
				tooltip += " \nRedeals: Ineffective";
			}
			findObj.title = tooltip;
		}
	}
}

function changeDiff(firstTime) {
	var diffSel = document.getElementById("gameDiff");
	var index = diffSel.selectedIndex;
	var selected = diffSel.options;
	
	if (firstTime) {
		if (getParam("diff") != -1 && isFinite(getParam("diff"))) {
			solGame.difficulty = parseInt(getParam("diff"));
			diffSel.selectedIndex = solGame.difficulty - 1;
		} else {
			solGame.difficulty = selected[index].index + 1;
		}
	} else {
		newGame(false,true);
		
		if (solGame.totalMoves == 0) {
			solGame.difficulty = selected[index].index + 1;
			solGame.redeals = 2;
			renderPlayarea();
			updateStatus("Difficulty successfully changed.");
			endingCheck();
		} else {
			diffSel.selectedIndex = solGame.difficulty - 1;
		}
	}

	switch (solGame.difficulty) {
		case 1:
			baseStatFile = "indefatigable";
			tableauBuilding = "dnUpSuit";
			tableauMovement = "oneCard";
			emptyPileRefills = "anyCard";
			maxRedeals = 2;
			break;
		case 2:
			baseStatFile = "perseverance";
			tableauBuilding = "downSuit";
			tableauMovement = "builds";
			emptyPileRefills = "none";
			maxRedeals = 2;
			break;
		case 3:
			baseStatFile = "cruel";
			tableauBuilding = "downSuit";
			tableauMovement = "oneCard";
			emptyPileRefills = "none";
			maxRedeals = -1;
			break;
	}
}
