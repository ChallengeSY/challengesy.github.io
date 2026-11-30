var baseStatFile = "concentration";
var freezeClicks = false;
window.onload = setupGame;
window.onresize = resizeHeight;
window.onbeforeunload = function(event) {confirmLeave(event, "")};

selectedCard = [null, null];
var plrCount = 1, activePlayer = 1;
var plrScores = [0, 0];

function setupGame() {
	var tableauPanel = document.getElementById("tableau");
	var leftPos, topPos;

	// Create tableau
	for (var y = 0; y < 4; y++) {
		for (var x = 0; x < 13; x++) {
			leftPos = x * COLUMN_WIDTH;
			topPos = y * 140;
			
			createDivFrag("x"+x+"y"+y,leftPos,topPos,y);
			
			addEvent(divFrag, "click", playCard, false);
			tableauPanel.appendChild(divFrag);
		}
	}
	
	selectX = -1;
	resizeHeight();
	loadSoundEffects();
	newGame(true,true);
}

// Victory conditions

function endingCheck() {
	if (plrCount > 1) {
		for (var p = 1; p <= plrCount; p++) {
			if (plrScores[p-1] >= 13) {
				updateStatus("Game Over! Player "+p+" wins!");
				playSound(gameWonSnd);
				solGame.gameActive = false;
			}
		}
	} else if (solGame.casualScore == 52) {
		if (solGame.moneyScore >= 80) {
			gameWon();
		} else {
			updateStatus("Defeat! You were unable to reach the required money quota.");
			playSound(gameLostSnd);
			solGame.gameActive = false;
		}
	}
}

// Checks for pairs that match in rank

function pairingMatch(objA, objB) {
	var outcome = false;
	
	if (getRank(objA) == getRank(objB)) {
		outcome = true;
	}

	return outcome;
}

// Play a card

function playCard(event) {
	var imgRef, selectionRef;
	var baseID, x, y;

	try {
		baseID = this.id;
		x = parseInt(baseID.substring(1,3));
		if (x < 10) {
			y = parseInt(baseID.substring(3,5));
		} else {
			y = parseInt(baseID.substring(4,6));
		}

		imgRef = document.getElementById("x" + x + "y" + y)
		if (selectX != -1) {
			selectionRef = document.getElementById("x" + selectX + "y" + height[selectX]);
		}
	
	
		if (solGame.gameActive == false) {
			updateStatus("The game has already ended!");
		} else if (freezeClicks) {
		} else if (!selectedCard[0]) {
			selectedCard[0] = solGame.tableau[x][y];
			
			playSound(cardUp);
			renderPlayarea();
		} else if (!selectedCard[1] && selectedCard[0] != solGame.tableau[x][y])  {
			selectedCard[1] = solGame.tableau[x][y];
			
			playSound(cardUp);
			renderPlayarea();
			
			freezeClicks = true;
			setTimeout(processPair, 1500);
		}
	} catch(err) {
		throwError(err);
	}
}

function processPair() {
	recordMove();
	playSound(cardDown);
	
	if (pairingMatch(selectedCard[0],selectedCard[1])) {
		scoreCards();
	} else {
		if (plrCount > 1) {
			activePlayer = 3 - activePlayer;
		} else {
			solGame.totalMoves--;
			undoCount++;
			solGame.moneyScore--;
		}
	}

	selectedCard = [null, null];

	renderPlayarea();
	endingCheck();
	freezeClicks = false;
}

function scoreCards() {
	for (var y = 0; y < 4; y++) {
		for (var x = 0; x < 13; x++) {
			if (solGame.tableau[x][y] == selectedCard[0] || solGame.tableau[x][y] == selectedCard[1]) {
				solGame.tableau[x][y] = null;
				solGame.casualScore++;
			}
		}
	}

	if (plrCount > 1) {
		plrScores[activePlayer-1]++;
	} else {
		solGame.moneyScore = solGame.moneyScore + 5;
	}
	playSound(scoreCard);
}

function updatePlrPanel() {
	document.getElementById("soloScore").style.display = (plrCount < 2 ? "" : "none");
	document.getElementById("versusScore").style.display = (plrCount < 2 ? "none" : "");
	
	for (var p = 1; p <= 2; p++) {
		var workObj = document.getElementById("plr"+p+"Score");
		
		workObj.innerHTML = plrScores[p-1];
		workObj.style.textDecoration = (activePlayer == p ? "underline" : "none");
	}
}

function customRender() {
	for (var y = 0; y < 4; y++) {
		for (var x = 0; x < 13; x++) {
			divRef = document.getElementById("x" + x + "y" + y);
			
			if (solGame.tableau[x][y]) {
				if (selectedCard[0] != solGame.tableau[x][y] && selectedCard[1] != solGame.tableau[x][y]) {
					divRef.innerHTML = "";
					divRef.title = "Face-down card";
				}
			} else if (y == 0) {
				renderDiv(divRef,"invis");
			}
		}
	}

	updatePlrPanel();
}


// Starts a new game

function newGame(greetings, newSeed) {
	var imgRef, passInvalid, message;
	
	message = "Abort this game and start a new game?";
	
	passInvalid = false;
	
	if (solGame.totalMoves == 0) {
		solGame.gameActive = false;
	} else if (solGame.gameActive && confirm(message)) {
		playSound(gameLostSnd);
		solGame.gameActive = false;
	}

	if (solGame.gameActive) {
		seedPassword = oldPassword;
		passField.value = seedPassword;
	} else {
		cardsDealt = 0;
		resetInternals();
		playDeck = new solDeck(1);
		if (newSeed) {
			shuffleDeck(1);
		} else {
			passInvalid = true;
			shuffleDeck(1);
		}
		
		for (var y = 0; y < 4; y++) {
			for (var x = 0; x < 13; x++) {
				solGame.tableau[x][y] = assignSeedCard();
			}
		}
		
		plrScores = [0, 0];
		activePlayer = 2;
		if (Math.random() < 0.5) {
			activePlayer--;
		}
		
		solGame.moneyScore = 0;
		renderPlayarea();
		
		if (greetings) {
			changeDiff(true);
			updateStatus("Welcome to Concentration Solitaire.");
		} else if (!newSeed) {
			updateStatus("Not a valid password. New game started");
		} else {
			updateStatus("Game started");
		}
		endingCheck();
	}
}

function changeDiff(firstTime) {
	var diffSel = document.getElementById("gameDiff");
	var index = diffSel.selectedIndex;
	var selected = diffSel.options;
	
	if (firstTime) {
		solGame.difficulty = selected[index].index + 1;
	} else {
		newGame(false,true);
		
		if (solGame.totalMoves == 0) {
			solGame.difficulty = selected[index].index + 1;
			updateStatus("Player count successfully changed.")
		} else {
			diffSel.selectedIndex = solGame.difficulty - 1;
		}
	}
	
	plrCount = solGame.difficulty;
	updatePlrPanel();
}
