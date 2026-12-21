// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "golfUpDnAnyNowrap";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 7;
tableauShape = "rect";
tableauDepth = 5;

tableauBuilding = "none";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 1;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 35;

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
			updateStatus("Difficulty successfully changed.");
		} else {
			document.getElementById("gameDiff").selectedIndex = solGame.difficulty - 1;
		}
	}

	switch (solGame.difficulty) {
		case 1:
			baseStatFile = "relaxedGolf";
			overrideTitle = "Relaxed Golf Solitaire";
			scoringModel = "golfUpDnAnyWrap";
			break;
		case 2:
			baseStatFile = "golf";
			scoringModel = "golfUpDnAnyNowrap";
			break;
		case 3:
			baseStatFile = "deadKing";
			overrideTitle = "Dead King Golf";
			scoringModel = "golfUpDnAnyNoking";
			break;
	}
}
