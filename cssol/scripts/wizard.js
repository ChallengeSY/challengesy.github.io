baseStatFile = "wizard";
window.onload = setupGame;
window.onresize = resizeHeight;
window.onbeforeunload = function(event) {confirmLeave(event, "")};
window.ondragover = allowDrop;
window.ondrop = deselectAll;
window.onkeydown = readKeyInput;
var overrideTitle = "";
var buildTxt = "";
var allowAnyBaseRank = false;
var KAbuild = false;
var deckCost = 0;
var scoreStockCards = false;
var reserveFound = 0;
var challengeDealing = false;
var forceFinalBottom = false;
var allowTableauWrapping = false;
var reserveFacedown = false;
var freeSpaceMult = 2;
var mountainWidth = 0;
var shiftTopRow = false;
var overrideFans = Infinity;
var heightLimit = Infinity;
var screenColumns = 11;
var screenFans = 6;
seriesPassword = "";

var newCard;
var acesFound = 0;
var kingsFound = 0;
var FAN_SPACING = 270;

function setupGame() {
	var tableauPanel = document.getElementById("tableau");
	var leftPos, topPos;
	var calcedReserveWidth = 0;
	var calcWidthNeeded = 0;
	var leftPadding = 0;
	var topPadding = 0;
	var addFoundationPadding;
	var reserveMultiplier = 1.0;
	totalJokers = useJokers.reduce((accumulator, currentValue) => accumulator + currentValue,0);
	
	maxScore = ((13-excludeRanks.length) * (4-excludeSuits.length) + totalJokers) * wizardDecks;
	pairingGame = (scoringModel.startsWith("pair"));
	golfGame = (scoringModel.startsWith("golf"));
	traditionalStock = (!golfGame);
	if (typeof foundationPiles === "undefined") {
		foundationPiles = wizardDecks*4;
	}
	
	if (window.innerWidth) {
		var screenWidth = window.innerWidth - 16;
		
		screenColumns = Math.floor(screenWidth / COLUMN_WIDTH);
		screenFans = Math.round(screenWidth / FAN_SPACING);
	}

	if (deckCost < maxScore) {
		// Create stock pile
		for (var i = 0; i < Math.ceil((maxScore - deckCost)/(wizardDecks+2)); i++) {
			leftPos = i;
			topPos = i;
		
			createDivFrag("stock"+i,leftPos,topPos,i);
			autoAddEvents(divFrag);
			tableauPanel.appendChild(divFrag);
		}
		
		topPadding = 150;
		if (!golfGame && window.innerHeight && window.innerHeight <= 768) {
			// Small height detected. Prohibit fanned waste pile in non-Golf games
			if (stockDealTo == 1) {
				stockDealTo = 0;
			}
		}
	
		if (stockDealTo == 0) {
			// Create a stacked waste pile
			for (var i = 0; i < maxScore; i++) {
				leftPos = COLUMN_WIDTH + Math.floor(i/(2+wizardDecks));
				topPos = Math.floor(i/(2+wizardDecks));

				createDivFrag("waste"+i,leftPos,topPos,i);
				autoAddEvents(divFrag);
				tableauPanel.appendChild(divFrag);
			}
			
			leftPadding = (wasteDealBy > 3 ? 3 : 2);
		} else {
			if (stockDealTo == 1) {
				wasteFanned = true;
				// Create a fanned waste pile
				for (var i = 0; i < maxScore; i++) {
					if (golfGame) {
						leftPos = COLUMN_WIDTH +  i * FANNING_X;
						topPos = 0;
					} else {
						leftPos = i * FANNING_X;
						topPos = topPadding;
					}

					createDivFrag("waste"+i,leftPos,topPos,i);
					autoAddEvents(divFrag);
					tableauPanel.appendChild(divFrag);
				}
				
				if (!golfGame) {
					topPadding = topPadding + 140;
				}
			} else {
				maxRedeals = 0;
			}

			leftPadding = 1;
		}
	} else if (golfGame) {
		// Create an empty "waste" pile
		topPadding = 140 + wizardDecks*10;
	
		if (stockDealTo == 0) {
			// Create a stacked waste pile
			for (var i = 0; i < maxScore; i++) {
				leftPos = COLUMN_WIDTH + Math.floor(i/3);
				topPos = Math.floor(i/3);

				createDivFrag("waste"+i,leftPos,topPos,i);
				autoAddEvents(divFrag);
				tableauPanel.appendChild(divFrag);
			}
			
			leftPadding = (wasteDealBy > 3 ? 3 : 2);
		} else {
			wasteFanned = true;
			// Create a fanned waste pile
			for (var i = 0; i < maxScore; i++) {
				leftPos = i * FANNING_X;
				topPos = 0;

				createDivFrag("waste"+i,leftPos,topPos,i);
				autoAddEvents(divFrag);
				tableauPanel.appendChild(divFrag);
			}
			
			leftPadding = 1;
		}
	} else {
		//Make an empty stock pile, if applicable
		if (maxRedeals != 0) {
			createDivFrag("stock0",0,0,0);
			addEvent(divFrag, "click", redealTableau, false);
			tableauPanel.appendChild(divFrag);
		}
		
		// Avoid Reserve-related bugs in case there is no stock available
		if (stockDealTo >= 4) {
			stockDealTo = 0;
		}
	}
	
	if ((golfGame || pairingGame) && baseStatFile != "seriesPlay" && enableFools && lastFool < scriptTime.getUTCFullYear() && excludeRanks.length == 0 && excludeSuits.length == 0) {
		excludeSuits = ["Club", "Diamond", "Heart", "Spade"];
		useJokers[0] += 26;
		useJokers[1] += 26;
	}
	
	if (tableauBuilding == "dnUpSuit") {
		freeSpaceMult = 999;
	}
	
	screenColumns -= leftPadding;
	
	try {
		reserveReusable = maxReserve;
				
		if (reserveStacked != null || (reserveReusable == 0 && prefilledReserve > 9)) {
			reserveMultiplier = FANNING_X / COLUMN_WIDTH;
		} else if (reserveReusable == 0 && prefilledReserve > 4) {
			reserveMultiplier = 0.5;
		}
	} catch(err) {
		// Blank catch. If these variables are undefined (no reserve slots at all), then we simply move on without them.
	}
	
	if (stockDealTo == 4 && deckCost >= maxScore) {
		stockDealTo = 0; // Invalidate Trapdoor concept; useless with no stock pile
	}
	
	if (stockDealTo >= 4) {
		reserveMultiplier = 0;
		calcedReserveWidth = 0;
		
		if (stockDealTo == 5) {
			reserveStacked = [0];
			
			var stackSize = Math.ceil((maxScore - deckCost) / maxReserve);
			var leftover = (maxScore - deckCost) % maxReserve;
			var stackPos = 0;
			
			for (var h = 0; h < maxReserve; h++) {
				if (leftover == 0 || h < leftover) {
					stackPos += stackSize;
				} else {
					stackPos += stackSize - 1;
				}
				
				reserveStacked.push(stackPos);
			}
			
			reserveReusable = 0;
		}
	} else {
		try {
			// If reserves are stacked, factor them in
			calcedReserveWidth = Math.ceil((1 - reserveMultiplier) + (Math.max(maxReserve,prefilledReserve) + Math.max(reserveStacked.length-1,0)*6) * reserveMultiplier);
		} catch(err) {
			// Otherwise, factor them out
			calcedReserveWidth = Math.ceil((1 - reserveMultiplier) + Math.max(maxReserve,prefilledReserve)  * reserveMultiplier);
		}
	}
	
	calcWidthNeeded = calcedReserveWidth + leftPadding;
	if (scoringModel != "noneScoreSpider" && !pairingGame) {
		calcWidthNeeded = calcWidthNeeded + foundationPiles;
	}
	
	if (stockDealTo == 5 && maxScore - deckCost > 0) {
		var maxSlots = maxScore - deckCost;
		reserveFound = maxSlots;
		
		for (var i = 0; i < maxSlots; i++) {
			var pool = 0;
			var depth = 0;
			
			while (pool+1 < reserveStacked.length && i >= reserveStacked[pool+1]) {
				pool++;
			}
			
			depth = i - reserveStacked[pool] ;
			leftPos = COLUMN_WIDTH * pool + depth * 2;
			topPos = topPadding + depth * 2;
			
			createDivFrag("open"+i,leftPos,topPos,"");
			divFrag.title = "Empty Reserve Slot";
			autoAddEvents(divFrag);
			tableauPanel.appendChild(divFrag);
		}
		
		topPadding = topPadding + 140;
	} else if (Math.max(maxReserve,prefilledReserve) > 0) {
		// Create reserve slots
		for (var i = 0; i < Math.max(maxReserve,prefilledReserve); i++) {
			if (stockDealTo < 4) {
				if (reserveStacked != null && reserveStacked.length > 1) {
					var k = 0;
					for (var j = 1; j < reserveStacked.length; j++) {
						if (i >= reserveStacked[j]) {
							k += 6;
						}
					}
					
					leftPos = leftPadding * COLUMN_WIDTH + ((i + k) * reserveMultiplier * COLUMN_WIDTH);
					topPos = 0;
				} else {
					leftPos = leftPadding * COLUMN_WIDTH + (i * reserveMultiplier * COLUMN_WIDTH);
					topPos = 0;
				}
			} else if (stockDealTo == 4) {
				leftPos = COLUMN_WIDTH * i;
				topPos = topPadding;
			}
			
			createDivFrag("open"+i,leftPos,topPos,"");
			divFrag.title = "Empty Reserve Slot";
			autoAddEvents(divFrag);
			tableauPanel.appendChild(divFrag);
		}
		reserveReusable = maxReserve;
		
		if ((scoringModel == "noneScoreSpider" || pairingGame || foundationPiles + calcedReserveWidth > Math.max(tableauWidth + 1,screenColumns)) &&
			deckCost >= maxScore) {
			topPadding = topPadding + 140;
		}
	} else {
		reserveReusable = 0;
	}

	if (scoringModel != "noneScoreSpider" && !pairingGame && !golfGame) {
		// Create foundation piles
		for (var i = 0; i < foundationPiles; i++) {
			if (tableauShape == "fan") {
				if (stockDealTo != 4 && (foundationPiles + calcedReserveWidth > screenFans*2 ||
					(Math.max(maxReserve,prefilledReserve,reserveFound) == 0 && (calcWidthNeeded > screenFans*2 || deckCost >= maxScore)))) {
					leftPos = Math.max(screenFans*2 - foundationPiles - 1,0);
					addFoundationPadding = true;
				} else {
					leftPos = Math.max(leftPadding,screenFans*2 - foundationPiles - 1);
				}
				
				leftPos = (i + leftPos) * FAN_SPACING/2;
			} else {
				if (stockDealTo != 4 && (foundationPiles + calcedReserveWidth > Math.max(tableauWidth + 1,screenColumns) ||
					(Math.max(maxReserve,prefilledReserve,reserveFound) == 0 && (calcWidthNeeded > Math.max(tableauWidth + 1,screenColumns) || deckCost >= maxScore)))) {
					leftPos = Math.max(tableauWidth-foundationPiles,0);
					addFoundationPadding = true;
				} else {
					leftPos = Math.max(leftPadding,calcWidthNeeded-foundationPiles,tableauWidth-foundationPiles);
				}
				
				leftPos = (i + leftPos) * COLUMN_WIDTH;
			}
			
			topPos = (addFoundationPadding ? topPadding : 0);
			
			createDivFrag("home"+i,leftPos,topPos,"");
			autoAddEvents(divFrag);
			tableauPanel.appendChild(divFrag);
		}

		if (addFoundationPadding || deckCost >= maxScore) {
			topPadding = topPadding + 140;
		}
	}
	
	if (stockDealTo == 4) {
		topPadding = topPadding + 140;
	}
	
	heightLimit = Math.min(heightLimit, maxScore);
	
	// Create tableau
	if (tableauWidth > 0) {
		if (tableauShape == "mount") {
			// Compute the total width, based on the number of "peaks". A pure pyramid has just 1 peak
			mountainWidth = tableauDepth*tableauWidth - (tableauWidth-1);
			shiftTopRow = (tableauDepth % 2 == 0);
			rectangularTableau = false;
			heightLimit = tableauDepth;
			
			// Hexagonal grid-- Used by Mountain and other non-rectangular tableaux
			for (var y = 0; y < heightLimit; y++) {
				for (var x = 0; x < mountainWidth; x++) {
					if (y % 2 == (shiftTopRow ? 0 : 1)) {
						leftPos = (x + 0.5) * COLUMN_WIDTH;
					} else {
						leftPos = x * COLUMN_WIDTH;
					}
					topPos = y * FANNING_Y + topPadding;
					
					createDivFrag("x"+x+"y"+y,leftPos,topPos,y);
					autoAddEvents(divFrag);
					tableauPanel.appendChild(divFrag);
				}
			}
		} else if (tableauShape == "parallel") {
			// Compute the total width, based on how large a parallelogram would be as it is slanted
			mountainWidth = tableauWidth + Math.ceil(tableauDepth/2) - 1;
			shiftTopRow = (tableauDepth % 2 == 0);
			rectangularTableau = false;
			heightLimit = tableauDepth;
			
			// Hexagonal grid
			for (var y = 0; y < heightLimit; y++) {
				for (var x = 0; x < mountainWidth; x++) {
					if (y % 2 == (shiftTopRow ? 0 : 1)) {
						leftPos = (x + 0.5) * COLUMN_WIDTH;
					} else {
						leftPos = x * COLUMN_WIDTH;
					}
					topPos = y * FANNING_Y + topPadding;
					
					createDivFrag("x"+x+"y"+y,leftPos,topPos,y);
					autoAddEvents(divFrag);
					tableauPanel.appendChild(divFrag);
				}
			}
		} else if (tableauShape == "fan") {
			// Fanned piles-- used by, well, fanned tableaux
			for (var y = 0; y < heightLimit; y++) {
				for (var x = 0; x < tableauWidth; x++) {
					var colsSkipped = (x % Math.min(screenFans, overrideFans)) * FAN_SPACING;
					leftPos = colsSkipped + y * FANNING_X;
					topPos = Math.floor(x / Math.min(screenFans, overrideFans)) * 140 + topPadding;
					
					createDivFrag("x"+x+"y"+y,leftPos,topPos,y);
					autoAddEvents(divFrag);
					tableauPanel.appendChild(divFrag);
				}
			}
		} else {
			// Square grid-- used by Rectangular and Trapazoidal tableaux
			for (var y = 0; y < heightLimit; y++) {
				for (var x = 0; x < tableauWidth; x++) {
					leftPos = x * COLUMN_WIDTH;
					topPos = y * FANNING_Y + topPadding;
					
					createDivFrag("x"+x+"y"+y,leftPos,topPos,y);
					autoAddEvents(divFrag);
					tableauPanel.appendChild(divFrag);
				}
			}
		}
	}

	if (scoringModel == "buildKASpider" || scoringModel == "noneScoreSpider") {
		solGame.spiderCon = tableauBuilding;
		
		if (tableauMovement.startsWith("dnUp")) {
			solGame.spiderCon = "down" + tableauMovement.substring(4);
		} else if (tableauMovement == "spiderStyle") {
			solGame.spiderCon = "downSuit";
		} else if (tableauMovement == "taranStyle") {
			solGame.spiderCon = "downColor";
		}
	} else if (pairingGame) {
		scoreStockCards = (stockDealTo > 1 || emptyAutoRefills > 0 || reserveReusable > 0 || emptyPileRefills == "anyCard");
		if (scoringModel == "pairAdd10butSelf") {
			if (excludeRanks.indexOf("10") < 0) {
				maxScore -= (4 - excludeSuits.length) * wizardDecks;
			}
		} else if (scoringModel == "pairSameSuit") {
			var scoreFloor = (4 - excludeSuits.length) * 2;
			maxScore = Math.floor(maxScore/scoreFloor) * scoreFloor;
		} else if (scoringModel == "pairSameRank" && excludeSuits.length % 2 != 0) {
			maxScore -= 13 - excludeRanks.length;
		}
		
		if (!scoreStockCards) {
			maxScore = Math.min(deckCost, maxScore);
		}
	} else if (golfGame) {
		maxScore = Math.min(deckCost, maxScore);
	}
	
	selectX = -1;
	try {
		// If the game has a unique setup, use its layout.
		mutateSetup();
	} catch(err) {
		// Otherwise, just stick with the standard "Wizard" layout.
	}
	try {
		changeDiff(true);
	} catch(err) {
		// Blank catch. Not all games have a difficulty system.
	}
	
	tableauPanel.onmouseup = emptySelection;
	resizeHeight();
	loadSoundEffects();
	newGame(true,(baseStatFile != "seriesPlay" || seriesPassword == ""));
}

function reposElement(objId, newX, newY) {
	var workObj = document.getElementById(objId);
	if (workObj) {
		if (newX < 0) {
			workObj.remove();
		} else {
			workObj.style.left = newX+"px";
			workObj.style.top = newY+"px";
		}
	}
}

function writeCommands(allowUndo) {
	document.write("<input id=\"newGame\" class=\"button\" type=\"button\" value=\"New\" onclick=\"newGame(false,true)\" title=\"Starts a new game\" />&nbsp;");
	if (allowUndo) {
		document.write("<input id=\"restartGame\" class=\"button\" type=\"button\" value=\"Restart\" onclick=\"restartGame(false)\" title=\"Restarts the game using the same password seed\" />&nbsp;");
	}
	if (scoringModel.startsWith("buildUp") || scoringModel.startsWith("halfNhalf")) {
		document.write("<input id=\"autoBuild\" class=\"button\" type=\"button\" value=\"Autobuild\" onclick=\"autoFinish()\" title=\"Automatically builds foundations where possible\" />&nbsp;");
	}
	document.write("<input id=\"helpButton\" class=\"button\" type=\"button\" value=\"Help\" onclick=\"toggleHelp()\" title=\"Toggles game instructions\" />&nbsp;");
	if (allowUndo) {
		document.write("<input id=\"undoMove\" class=\"button\" type=\"button\" value=\"Undo\" onclick=\"undoMove()\" title=\"Undoes the last move\" />&nbsp;");
		document.write("<input id=\"passButton\" class=\"button\" type=\"button\" value=\"Password\" onclick=\"togglePass()\" title=\"Toggles seed password display\" />&nbsp;");
	}
	document.write("&mdash; Score: <span id=\"casualScore\">0</span>");
	if (allowUndo) {
		document.write("<span id=\"passDisp\"><br />Password: <input id=\"password\" class=\"text\" type=\"text\" size=\"60\" onchange=\"newGame(false,false)\" /></span>");
	}
}

/* ------------------------------------------------------------------------ */

function dealStock() {
	var newCard;
	var emptyTableau = false;
	
	if (solGame.gameActive) {
		updateStatus("&emsp;");
		if (selectX == 99) {
			deselectAll();
			selectX = 1;
		}
		
		for (var h = 0; h < tableauWidth; h++) {
			if (solGame.tableau[h][0] == null) {
				emptyTableau = true;
				break;
			}
		}
		
		if (golfGame) {
			if (solGame.stockRemain) {
				recordMove();
				solGame.wasteSize++;
				solGame.stockPile[solGame.wasteSize] = assignSeedCard();
				solGame.stockRemain--;
				
				playSound(cardDown);
			}
			renderPlayarea();
			endingCheck();
		} else if (stockDealTo < 0) {
			updateStatus("Manual stock dealing is disabled.");
		} else if (stockDealTo < 2) {
			if (dynamicDealCt) {
				wasteDealBy = solGame.redeals + 1;
			}
			
			// Deal to waste
			if (solGame.stockRemain) {
				for (var i = 1; i <= wasteDealBy; i++) {
					if (solGame.stockRemain > 0) {
						if (i == 1) {
							recordMove();
						}
						solGame.wasteSize++;
						solGame.stockRemain--;
					}
				}
				playSound(cardDown);
				
			} else if (solGame.redeals > 0) {
				if (solGame.wasteSize >= 0) {
					recordMove();
					solGame.stockRemain = solGame.wasteSize + 1;
					solGame.wasteSize = -1;
					
					solGame.redeals--;
					playSound(redealSnd);
				}
			}
			renderPlayarea();
			endingCheck();
		} else if (stockDealTo == 3 && emptyTableau) {
			if (solGame.stockRemain > 0) {
				updateStatus("A new row may not be dealt while there are empty columns.");
			}
		} else {
			for (var j = 0; j < wasteDealBy; j++) {
				if (stockDealTo < 5) {
					for (var i = 0; i < tableauWidth; i++) {
						if (solGame.stockRemain) {
							if (i == 0 && j == 0) {
								playSound(redealSnd);
								recordMove();
							}
							
							solGame.stockRemain--;
							do {
								newCard = assignSeedCard();
							} while (startingCards >= 4 && newCard.rank == baseRank);
							if (stockDealTo < 4) {
								// Deal row(s) to tableau
								solGame.tableau[i][++solGame.height[i]] = newCard;
							} else if (stockDealTo == 4) {
								// Push row(s) through the "trapdoor"
								if (solGame.reserveSlot[i]) {
									solGame.tableau[i][++solGame.height[i]] = solGame.reserveSlot[i];
								}
								solGame.reserveSlot[i] = newCard;
							}
							
						} else if (i > 0 && stockDealTo == 4) {
							// Finish pushing the reserve once stock is exhausted
							if (solGame.reserveSlot[i]) {
								solGame.tableau[i][++solGame.height[i]] = solGame.reserveSlot[i];
							}
							solGame.reserveSlot[i] = null;
						} else {
							break;
						}
					}
				} else {
					for (var i = 0; i < reserveStacked.length-1; i++) {
						if (solGame.stockRemain) {
							if (i == 0) {
								playSound(redealSnd);
								recordMove();
							}

							solGame.stockRemain--;
							do {
								newCard = assignSeedCard();
							} while (startingCards >= 4 && newCard.rank == baseRank);
							
							var h = reserveStacked[i];
							
							while (solGame.reserveSlot[h] != null) {
								h++;
							}
							
							solGame.reserveSlot[h] = newCard;
						}
					}
				}
			}
			renderPlayarea();
			endingCheck();
		}
	}
}

function quickDealStock() {
	if (solGame.stockRemain) {
		if (stockDealTo >= 0 && stockDealTo < 2) {
			solGame.wasteSize++;
			solGame.stockRemain--;
		} else {
			solGame.stockRemain--;
			do {
				newCard = assignSeedCard();
			} while (startingCards >= 4 && newCard.rank == baseRank);
			
			return newCard;
		}
	}

	return null;
}

function deleteEntry() {
	for (var i = solGame.wasteSize; i < 324; i++) {
		solGame.stockPile[i] = solGame.stockPile[i+1];
	}
	solGame.stockPile[324] = null;
	solGame.wasteSize--;
}

function playWaste(event) {
	var divRef = document.getElementById("waste" + solGame.wasteSize);
	var selectionRef;
	if (selectX >= 0 && selectX < 49) {
		selectionRef = document.getElementById("x" + selectX + "y" + solGame.height[selectX]);
	} else if (selectX >= reserveStart && selectX < 99) {
		selectionRef = document.getElementById("open" + (selectX - reserveStart));
	}

	if (!solGame.gameActive) {
		if (baseStatFile != "seriesPlay") {
			updateStatus("The game has already ended!");
		}
	} else if (selectX == -1) {
		if (solGame.stockPile[solGame.wasteSize].rank == "King" && scoringModel == "pairAdd13") {
			recordMove();
			deleteEntry();
			if (scoreStockCards) {
				solGame.casualScore++;
			}
			
			playSound(scoreCard);
			renderPlayarea();
			endingCheck();
		} else if (solGame.stockPile[solGame.wasteSize].rank == "Ace" && scoringModel == "pairAdd15") {
			recordMove();
			deleteEntry();
			if (scoreStockCards) {
				solGame.casualScore++;
			}
			
			playSound(scoreCard);
			renderPlayarea();
			endingCheck();
		} else {
			selectCard(divRef);
			selectX = 99;
		}
	} else if (selectX == 99) {
		deselectCard(divRef);
		selectX = -1;
	} else if (pairingGame) {
		if (selectX >= reserveStart) {
			if (pairCheck(solGame.stockPile[solGame.wasteSize],solGame.reserveSlot[selectX-reserveStart])) {
				recordMove();
				solGame.reserveSlot[selectX-reserveStart] = null;
				solGame.casualScore++;
				
				deleteEntry();
				if (scoreStockCards) {
					solGame.casualScore++;
				}
				
				playSound(cardDown);
				playSound(scoreCard);
				renderPlayarea();
				endingCheck();
			} else {
				updateStatus("Invalid move. " + buildTxt);
				deselectCard(selectionRef);
			}
		
			selectDepth = 0;
			selectX = -1;
		} else if (pairCheck(solGame.stockPile[solGame.wasteSize],solGame.tableau[selectX][solGame.height[selectX]])) {
			recordMove();
			solGame.tableau[selectX][solGame.height[selectX]] = null;
			solGame.height[selectX]--;
			solGame.casualScore++;
			
			deleteEntry();
			if (scoreStockCards) {
				solGame.casualScore++;
			}
			
			playSound(cardDown);
			playSound(scoreCard);
			renderPlayarea();
			endingCheck();
		} else {
			updateStatus("Invalid move. " + buildTxt);
			deselectCard(selectionRef);
		
			selectDepth = 0;
			selectX = -1;
		}
	} else {
		updateStatus("Invalid move. No building on the waste pile.");
		deselectAll();
		
		selectDepth = 0;
		selectX = -1;
	}
}

function redealTableau() {
	if (solGame.redeals > 0) {
		recordMove();
		try {
			// Some games may have unique redeal mechanisms. The rest of the code below is for games that don't need it.
			redealTableauOverride();
		} catch {
			var restockPile = [];
			
			// Collect all the cards that are in the tableau
			for (var x = 0; x < tableauWidth; x++) {
				for (var y = solGame.height[x]; y >= 0; y--) {
					restockPile.push(solGame.tableau[x][y]);
					
					solGame.tableau[x][y] = null;
					solGame.height[x]--;
				}
			}
			
			// Redeal the entire tableau
			for (var x = 0; x < tableauWidth; x++) {
				if (restockPile.length >= tableauDepth) {
					// If there are enough cards in the collected stock to deal the specified number of cards, do so
					for (var y = tableauDepth-1; y >= 0; y--) {
						solGame.tableau[x][y] = restockPile.shift();
					}
					
					solGame.height[x] = tableauDepth - 1;
				} else {
					// Otherwise, take what remains (if any), and call it a wrap
					solGame.height[x] = restockPile.length - 1;
					
					for (var y = solGame.height[x]; y >= 0; y--) {
						solGame.tableau[x][y] = restockPile.shift();
					}
					
					break;
				}
			}
		}
		
		playSound(redealSnd);
		forceRender = true;
		
		solGame.redeals--;
		renderPlayarea();
		endingCheck();
	}
}

/* ------------------------------------------------------------------------ */
// Do these two cards build, according to the configuration?

function buildCheck(objA, objB, auxConn) {
	var outcome = false;
	if (!pairingGame && !golfGame) {
		buildTxt = "No building on the tableau";
	}
	
	if (golfGame) {
		if (objB == null) {
			// Always take the first card, if empty
			outcome = true;
		} else {
			switch (scoringModel) {
				case "golfUpDnAnyNoking":
					if (totalJokers > 0) {
						buildTxt = "Only a Joker may be placed on a King.";
					} else {
						buildTxt = "No building on a King.";
					}
					
					if (getRank(objB) == 13 && !jokerInvolved(objA, objB)) {
						outcome = false;
						break;
					}

					// Fall through, unless a King has been found on the top of the Waste pile
				case "golfUpDnAnyNowrap":
					buildTxt = "Build up or down regardless of suit. Wrapping disabled.";
					
					if (buildWrap(objA,objB) || buildWrap(objB,objA)) {
						outcome = false;
						break;
					}

					// Fall through, unless a King-Ace loop has been discovered
				case "golfUpDnAnyWrap":
					if (jokerInvolved(objA, objB)) {
						outcome = true;
					}
					if (getRank(objA) == getRank(objB) - 1) {
						outcome = true;
					}
					if (getRank(objA) == getRank(objB) + 1) {
						outcome = true;
					}
					if (buildWrap(objA,objB) || buildWrap(objB,objA)) {
						outcome = true;
					}
					
					if (!buildTxt.endsWith("Wrapping disabled.")) {
						buildTxt = "Build up or down regardless of suit. Wrapping enabled.";
					}
					break;
				case "golfUpAny":
					outcome = (getRank(objA) == getRank(objB) + 1 || buildWrap(objA,objB));
					if (jokerInvolved(objA, objB)) {
						outcome = true;
					}
					buildTxt = "Build up regardless of suit. Wrapping enabled.";
					break;
			}
		}
	} else if (auxConn == "suit") {
		if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 ||
			objB.rank == "King" && objA.rank == "Ace") &&
			objA.suit == objB.suit && ((objB.rank != finalRank && objA.rank != baseRank) || allowTableauWrapping)) {
			outcome = true;
		}
	} else if (auxConn == "color") {
		if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 ||
			objB.rank == "King" && objA.rank == "Ace") &&
			getColor(objA) == getColor(objB) && (objB.rank != finalRank && objA.rank != baseRank || allowTableauWrapping)) {
			outcome = true;
		}
	} else {
		switch (tableauBuilding) {
			case "downSuit":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 || buildWrap(objA, objB)) &&
					objA.suit == objB.suit && ((objB.rank != finalRank && objA.rank != baseRank) || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build down tableau by suit.";
				break;
			case "dnUpSuit":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 ||
					rankValue[getRank(objA)] == rankValue[getRank(objB)] - 1 ||
					buildWrap(objA, objB) || buildWrap(objB, objA)) && objA.suit == objB.suit &&
					((objA.rank != finalRank && objA.rank != baseRank) || (objB.rank != finalRank && objB.rank != baseRank) || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build up or down tableau by suit.";
				break;
			case "downDiffSuit":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 || buildWrap(objA, objB)) &&
					objA.suit != objB.suit && (objB.rank != finalRank && objA.rank != baseRank || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build down tableau by any non-matching suit.";
				break;
			case "downColor":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 || buildWrap(objA, objB)) &&
					getColor(objA) == getColor(objB) && (objB.rank != finalRank && objA.rank != baseRank || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build down tableau by color.";
				break;
			case "dnUpColor":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 ||
					rankValue[getRank(objA)] == rankValue[getRank(objB)] - 1 ||
					buildWrap(objA, objB) || buildWrap(objB, objA)) && getColor(objA) == getColor(objB) &&
					((objA.rank != finalRank && objA.rank != baseRank) || (objB.rank != finalRank && objB.rank != baseRank) || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build up or down tableau by color.";
				break;
			case "downColorAlt":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 || buildWrap(objA, objB)) &&
					getColor(objA) != getColor(objB) && (objB.rank != finalRank && objA.rank != baseRank || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build down tableau by alternating colors.";
				break;
			case "dnUpColorAlt":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 ||
					rankValue[getRank(objA)] == rankValue[getRank(objB)] - 1 ||
					buildWrap(objA, objB) || buildWrap(objB, objA)) && getColor(objA) != getColor(objB) &&
					((objA.rank != finalRank && objA.rank != baseRank) || (objB.rank != finalRank && objB.rank != baseRank) || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build up or down tableau by alternating colors.";
				break;
			case "downAnySuit":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 || buildWrap(objA, objB)) &&
					(objB.rank != finalRank && objA.rank != baseRank || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build down tableau regardless of suit.";
				break;
			case "dnUpAnySuit":
				if ((rankValue[getRank(objA)] == rankValue[getRank(objB)] + 1 ||
					rankValue[getRank(objA)] == rankValue[getRank(objB)] - 1 ||
					buildWrap(objA, objB) || buildWrap(objB, objA)) &&
					((objA.rank != finalRank && objA.rank != baseRank) || (objB.rank != finalRank && objB.rank != baseRank) || allowTableauWrapping)) {
					outcome = true;
				}
				buildTxt = "Build up or down tableau regardless of suit.";
				break;
			case "sameRank":
				outcome = (rankValue[getRank(objA)] == rankValue[getRank(objB)]);
				buildTxt = "Build tableau by same rank.";
				break;
		}
		
		if (allowTableauWrapping) {
			buildTxt = buildTxt + " Wrapping enabled.";
		}
	}
	

	return outcome;
}

// Do these two cards pair up, according to the configuration?

function pairCheck(objA, objB, auxConn) {
	var outcome = false;
	buildTxt = "";
	
	if (!objA || !objB) {
		return false;
	}
	
	switch (scoringModel) {
		case "pairSameRank":
			if (getRank(objA) == getRank(objB)) {
				outcome = true;
			}
			buildTxt = "Remove pairs that match in rank.";
			break;
		case "pairSameSuit":
			if (getSuit(objA) == getSuit(objB)) {
				outcome = true;
			}
			buildTxt = "Remove pairs that match in suit.";
			break;
		case "pairAdd10butSelf":
			if (rankValue[getRank(objA)] + rankValue[getRank(objB)] == 10) {
				outcome = true;
			} else if (rankValue[getRank(objA)] > 10 && rankValue[getRank(objA)] == rankValue[getRank(objB)]) {
				outcome = true;
			}
			buildTxt = "Remove pairs that add up to ten. (Face cards are instead removed if they match in rank.)";
			break;
		case "pairAdd10":
			if (rankValue[getRank(objA)] + rankValue[getRank(objB)] == 10) {
				outcome = true;
			} else if (rankValue[getRank(objA)] >= 10 && rankValue[getRank(objA)] == rankValue[getRank(objB)]) {
				outcome = true;
			}
			buildTxt = "Remove pairs that add up to ten. (Tens and face cards are instead removed if they match in rank.)";
			break;
		case "pairAdd11":
			if (rankValue[getRank(objA)] + rankValue[getRank(objB)] == 11) {
				outcome = true;
			} else if (rankValue[getRank(objA)] >= 11 && rankValue[getRank(objA)] == rankValue[getRank(objB)]) {
				outcome = true;
			}
			buildTxt = "Remove pairs that add up to eleven. (Face cards are instead removed if they match in rank.)";
			break;
		case "pairAdd12":
			if (rankValue[getRank(objA)] + rankValue[getRank(objB)] == 11) {
				outcome = true;
			} else if (rankValue[getRank(objA)] >= 12 && rankValue[getRank(objA)] == rankValue[getRank(objB)]) {
				outcome = true;
			}
			buildTxt = "Remove pairs that add up to twelve. (Kings and Queens are instead removed if they match in rank.)";
			break;
		case "pairAdd12royal":
			if (rankValue[getRank(objA)] + rankValue[getRank(objB)] == 11) {
				outcome = true;
			} else if (rankValue[getRank(objA)] >= 12 && rankValue[getRank(objB)] >= 12 && rankValue[getRank(objA)] != rankValue[getRank(objB)]) {
				outcome = true;
			}
			buildTxt = "Remove pairs that add up to twelve. (Kings and Queens are instead removed if one is paired with the other.)";
			break;
		case "pairAdd13":
			if (rankValue[getRank(objA)] + rankValue[getRank(objB)] == 13) {
				outcome = true;
			}
			buildTxt = "Remove pairs that add up to thirteen.";
			break;
		case "pairAdd14":
			if (rankValue[getRank(objA)] + rankValue[getRank(objB)] == 14) {
				outcome = true;
			}
			buildTxt = "Remove pairs that add up to fourteen.";
			break;
		case "pairAdd15":
			if (rankValue[getRank(objA)] + rankValue[getRank(objB)] == 15) {
				outcome = true;
			}
			buildTxt = "Remove pairs that add up to fifteen.";
			break;
	}

	return (outcome || jokerInvolved(objA, objB));
}

// Check for victory conditions and available moves
function endingCheck() {
	if (solGame.casualScore >= maxScore) {
		gameWon();
	} else {
		var movesPoss = [0, 0];
		var moveCap = 1;
		var checkAux = null;
		
		if (solGame.stockRemain > 0) {
			if (stockDealTo >= 0) {
				// Stock is not empty; count it as a legal and unique move whenever manual dealing is enabled
				movesPoss[0]++;
				movesPoss[1]++;
			}
		} else if (solGame.redeals > 0 && solGame.wasteSize > 0) {
			// Check the waste pile. If no new unique moves are possible, treat redeals as a "duplicate" move
			movesPoss[0]++;
			
			if (validateWaste()) {
				movesPoss[1]++;
			}
		} else if (solGame.redeals > 0 && deckCost >= maxScore) {
			// No waste pile to check. Treat this as a legal and unique move
			movesPoss[0]++;
			movesPoss[1]++;
		}
		
		for (var b = 0; b < tableauWidth; b++) {
			if (solGame.height[b] < 0) {
				if (emptyPileRefills == "anyCard") {
					movesPoss[0]++;
					movesPoss[1]++;
					moveCap = moveCap * freeSpaceMult;
				}
			}
		}
		
		if (tableauMovement != "oneCard") {
			moveCap = Infinity;
			
			if (tableauMovement == "taranStyle") {
				checkAux = "color";
			} else if (tableauMovement == "spiderStyle") {
				checkAux = "suit";
			}
		}
		
		if (golfGame) {
			for (var r = 0; r < 49; r++) {
				if (solGame.reserveSlot[r] == null) {
					if (r < reserveReusable) {
						movesPoss[0]++;
						movesPoss[1]++;
					}
				} else if (reserveStacked == null || solGame.reserveSlot[r+1] == null || newSubRestack(r+1)) {
					for (var dx = 0; dx < tableauWidth; dx++) {
						if (solGame.height[dx] >= 0) {
							if (buildCheck(solGame.reserveSlot[r],solGame.stockPile[solGame.wasteSize])) {
								movesPoss[0]++;
								movesPoss[1]++;
							}
						}
					}
				}
			}
			
			if (!rectangularTableau) {
				for (var y = 0; y < tableauDepth; y++) {
					for (var x = 0; x < mountainWidth; x++) {
						if (solGame.tableau[x][y] && !solGame.obstructed[x][y] && buildCheck(solGame.tableau[x][y],solGame.stockPile[solGame.wasteSize])) {
							movesPoss[0]++;
							movesPoss[1]++;
						}
					}
				}
			} else {
				for (var a = 0; a < tableauWidth; a++) {
					if (solGame.height[a] >= 0) {
						if (buildCheck(solGame.tableau[a][solGame.height[a]],solGame.stockPile[solGame.wasteSize])) {
							movesPoss[0]++;
							movesPoss[1]++;
						}
					}
				}
			}
		} else if (pairingGame) {
			for (var r = 0; r < 49; r++) {
				if (solGame.reserveSlot[r] == null) {
					if (r < reserveReusable) {
						movesPoss[0]++;
						movesPoss[1]++;
					}
				} else if (reserveStacked == null || solGame.reserveSlot[r+1] == null || newSubRestack(r+1)) {
					if ((scoringModel == "pairAdd13" && solGame.reserveSlot[r].rank == "King") ||
						(scoringModel == "pairAdd15" && solGame.reserveSlot[r].rank == "Ace")) {
					movesPoss[0]++;
					movesPoss[1]++;
					}
					
					if (!rectangularTableau) {
						for (var dy = 0; dy < tableauDepth; dy++) {
							for (var dx = 0; dx < tableauWidth; dx++) {
								if (solGame.tableau[dx][dy] && !solGame.obstructed[dx][dy]) {
									if (pairCheck(solGame.tableau[dx][dy],solGame.reserveSlot[r])) {
										movesPoss[0]++;
										movesPoss[1]++;
									}
								}
							}
						}
					} else {
						for (var dx = 0; dx < tableauWidth; dx++) {
							if (solGame.height[dx] >= 0) {
								if (pairCheck(solGame.tableau[dx][solGame.height[dx]],solGame.reserveSlot[r])) {
									movesPoss[0]++;
									movesPoss[1]++;
								}
							}
						}
					}
				
					for (var pr = r+1; pr < 49; pr++) {
						if (reserveStacked == null || solGame.reserveSlot[pr+1] == null || newSubRestack(pr+1)) {
							if (pairCheck(solGame.reserveSlot[pr],solGame.reserveSlot[r])) {
								movesPoss[0]++;
								movesPoss[1]++;
							}
						}
					}
				}
			}
			
			if (!rectangularTableau) {
				for (var y = 0; y < tableauDepth; y++) {
					for (var x = 0; x < mountainWidth; x++) {
						if (solGame.tableau[x][y] && !solGame.obstructed[x][y]) {
							if ((scoringModel == "pairAdd13" && solGame.tableau[x][y].rank == "King") ||
								(scoringModel == "pairAdd15" && solGame.tableau[x][y].rank == "Ace")) {
								movesPoss[0]++;
								movesPoss[1]++;
							} else {
								for (var dy = 0; dy < tableauDepth; dy++) {
									for (var dx = 0; dx < mountainWidth; dx++) {
										if (solGame.tableau[dx][dy] && !solGame.obstructed[dx][dy] && (x != dx || y != dy) && pairCheck(solGame.tableau[x][y],solGame.tableau[dx][dy])) {
											movesPoss[0]++;
											movesPoss[1]++;
										}
									}
								}
							}
							
							if (solGame.wasteSize >= 0 && pairCheck(solGame.tableau[x][y],solGame.stockPile[solGame.wasteSize])) {
								movesPoss[0]++;
								movesPoss[1]++;
							}
						}
					}
				}
			} else {
				for (var x = 0; x < tableauWidth; x++) {
					if (solGame.tableau[x][solGame.height[x]]) {
						if ((scoringModel == "pairAdd13" && solGame.tableau[x][solGame.height[x]].rank == "King") ||
							(scoringModel == "pairAdd15" && solGame.tableau[x][solGame.height[x]].rank == "Ace")) {
							movesPoss[0]++;
							movesPoss[1]++;
						} else {
							for (var dx = x+1; dx < tableauWidth; dx++) {
								if (pairCheck(solGame.tableau[x][solGame.height[x]],solGame.tableau[dx][solGame.height[dx]])) {
									movesPoss[0]++;
									movesPoss[1]++;
								}
							}
						}
					}
							
					if (solGame.wasteSize >= 0 && pairCheck(solGame.tableau[x][solGame.height[x]],solGame.stockPile[solGame.wasteSize])) {
						movesPoss[0]++;
						movesPoss[1]++;
					}
				}
			}
			
			if (solGame.wasteSize >= 0) {
				if ((scoringModel == "pairAdd13" && solGame.stockPile[solGame.wasteSize].rank == "King") ||
					(scoringModel == "pairAdd15" && solGame.stockPile[solGame.wasteSize].rank == "Ace")) {
					movesPoss[0]++;
					movesPoss[1]++;
				}
			}
		} else {
			for (var r = 0; r < 49; r++) {
				if (solGame.reserveSlot[r] == null) {
					if (r < reserveReusable) {
						movesPoss[0]++;
						movesPoss[1]++;
						moveCap++;
					}
				} else if (reserveStacked == null || solGame.reserveSlot[r+1] == null || newSubRestack(r+1)) {
					if (!reserveTerrace) {
						for (var dx = 0; dx < tableauWidth; dx++) {
							if (solGame.height[dx] >= 0) {
								if (buildCheck(solGame.tableau[dx][solGame.height[dx]],solGame.reserveSlot[r]) && solGame.height[dx] + 1 < heightLimit) {
									movesPoss[0]++;
									movesPoss[1]++;
								}
							} else if (emptyPileRefills == "finalRank" && solGame.reserveSlot[r].rank == finalRank) {
								movesPoss[0]++;
								movesPoss[1]++;
							}
						}
					}
					
					if (scoringModel.startsWith("buildUp") || scoringModel.startsWith("halfNhalf") || scoringModel == "buildKASpider") {
						for (var f = 0; f < foundationPiles; f++) {
							if (foundationCheck(solGame.foundationPile[f], solGame.reserveSlot[r], f >= wizardDecks*2)) {
								movesPoss[0]++;
								movesPoss[1]++;
							}
						}
					}
				}
			}

			if (solGame.wasteSize >= 0) {
				for (var w = 0; w < tableauWidth; w++) {
					if (solGame.height[w] >= 0) {
						if (buildCheck(solGame.tableau[w][solGame.height[w]],solGame.stockPile[solGame.wasteSize]) && solGame.height[w] + 1 < heightLimit) {
							movesPoss[0]++;
							movesPoss[1]++;
						}
					} else if (emptyPileRefills == "finalRank" && solGame.stockPile[solGame.wasteSize].rank == finalRank) {
						movesPoss[0]++;
						movesPoss[1]++;
					}
				}
				
				if (scoringModel.startsWith("buildUp") || scoringModel.startsWith("halfNhalf") || scoringModel == "buildKASpider") {
					for (var f = 0; f < foundationPiles; f++) {
						if (foundationCheck(solGame.foundationPile[f], solGame.stockPile[solGame.wasteSize], f >= wizardDecks*2)) {
							movesPoss[0]++;
							movesPoss[1]++;
						}
					}
				}
			}

			try {
				for (var x = 0; x < tableauWidth; x++) {
					if (solGame.height[x] >= 0) {
						for (var y = solGame.height[x]; y >= solGame.downturn[x]; y--) {
							if (y == solGame.height[x] || tableauMovement == "yukonStyle" || (buildCheck(solGame.tableau[x][y],solGame.tableau[x][y+1],checkAux) && Math.abs(solGame.height[x] - y) < moveCap)) {
								for (var dx = 0; dx < tableauWidth; dx++) {
									if (x != dx) {
										if (solGame.height[dx] >= 0) {
											if (buildCheck(solGame.tableau[dx][solGame.height[dx]],solGame.tableau[x][y]) && solGame.height[x] + solGame.height[dx]-y + 1 < heightLimit) {
												movesPoss[0]++;
												
												if (((solGame.height[x] == 0 && emptyPileRefills != "anyCard") ||
													((y > 0 && buildCheck(solGame.tableau[dx][solGame.height[dx]],solGame.tableau[x][y],checkAux) && !buildCheck(solGame.tableau[x][y-1],solGame.tableau[x][y],checkAux)) || y == solGame.downturn[x])) && 
													((solGame.tableau[x][y].rank != finalRank && solGame.tableau[dx][solGame.height[dx]].rank != baseRank) || y > 0)) {
													movesPoss[1]++;
												}
											}
										} else if (emptyPileRefills == "finalRank" && solGame.tableau[x][y].rank == finalRank) {
											if (y > 0) {
												movesPoss[0]++;
												movesPoss[1]++;
											}
										}
									}
								}
								
								if (validateKAcombo(x,y)) {
									movesPoss[0]++;
									movesPoss[1]++;
								}
							} else {
								break;
							}
						}
						
						if (scoringModel.startsWith("buildUp") || scoringModel.startsWith("halfNhalf") || scoringModel == "buildKASpider") {
							for (var f = 0; f < foundationPiles; f++) {
								if (foundationCheck(solGame.foundationPile[f], solGame.tableau[x][solGame.height[x]], f >= foundationPiles/2)) {
									movesPoss[0]++;
									movesPoss[1]++;
									break;
								}
							}
						}
					}
				}
			} catch(err) {
				console.error("Error found at ("+x+","+y+"): "+err);
			}
		}
		
		if (allowAnyBaseRank && solGame.casualScore <= 0) {
			setBaseRank("");
		}
		
		var lowStock = ((stockDealTo >= 0 && stockDealTo < 2 && solGame.stockRemain <= wasteDealBy) ||
			(stockDealTo >= 2 && solGame.stockRemain < tableauWidth) || stockDealTo < 0);
		
		if (movesPoss[0] <= 0) {
			noMovesLeft();
		} else if (movesPoss[1] <= 0) {
			updateStatus("Warning! There appears to be no unique moves...");
		} else if (movesPoss[0] <= 1 && solGame.totalMoves > 0 && lowStock) {
			updateStatus("Tension is brewing...");
		}
		console.log(movesPoss[0]+" move(s) possible. ("+movesPoss[1]+" unique)");
	}
}

//Check the waste to see if additional moves can be done post-redeal
function validateWaste() {
	var checkCard = wasteDealBy - 1;
	
	for (var g = 0; g < solGame.wasteSize; g++) {
		if (g % wasteDealBy == wasteDealBy - 1 || g == solGame.wasteSize || dynamicDealCt) {
			if (pairingGame) {
				if ((scoringModel == "pairAdd13" && solGame.stockPile[g].rank == "King") ||
					(scoringModel == "pairAdd15" && solGame.stockPile[g].rank == "Ace")) {
					submoves++;
				} else if (!rectangularTableau) {
					for (var y = 0; y < tableauDepth; y++) {
						for (var x = 0; x < mountainWidth; x++) {
							if (solGame.tableau[x][y] && !solGame.obstructed[x][y]) {
								if (pairCheck(solGame.tableau[x][y],solGame.stockPile[g])) {
									return true;
								}
							}
						}
					}
				} else {
					for (var x = 0; x < tableauWidth; x++) {
						if (pairCheck(solGame.tableau[x][solGame.height[x]],solGame.stockPile[g])) {
							return true;
						}
					}
				}
			} else {
				for (var x = 0; x < tableauWidth; x++) {
					if (solGame.height[x] >= 0) {
						if (buildCheck(solGame.tableau[x][solGame.height[x]],solGame.stockPile[g]) && solGame.height[x] + 1 < heightLimit) {
							return true;
						}
					} else if (emptyPileRefills == "finalRank" && solGame.stockPile[g].rank == finalRank) {
						return true;
					}
				}
				
				for (var f = 0; f < foundationPiles; f++) {
					if (foundationCheck(solGame.foundationPile[f], solGame.stockPile[g])) {
						return true;
					}
				}
			}
		}
	}
	
	// No matches were found. Count this only as a non-unique move
	return false;
}

// Validates the selected (or theoretical) stack for a potential King-Ace combo
function validateKAcombo(a, b) {
	var kaBuildCombo = 0;
	
	if (scoringModel != "buildKASpider") {
		return false;
	}
	
	for (var c = solGame.height[a]; c >= b; c--) {
		if (kaBuildCombo >= 0) {
			if ((kaBuildCombo == 0 || cardsConnected(solGame.tableau[a][c+1],solGame.tableau[a][c])) && rankValue[getRank(solGame.tableau[a][c])] == kaBuildCombo + 1) {
				kaBuildCombo++;
			} else {
				kaBuildCombo = -1;
			}
		}
	}
	
	return (kaBuildCombo == 13);
}

/* ------------------------------------------------------------------------ */
// Play a card
function playCard(event) {
	var divRef, selectionRef, yRef;
	var baseID, x, y;

	baseID = this.id;
	if (baseID.substring(0,4) == "open") {
		x = parseInt(baseID.substring(4,6));
		y = -1;
	} else {
		x = parseInt(baseID.substring(1,3));
		if (x < 10) {
			y = parseInt(baseID.substring(3,5));
		} else {
			y = parseInt(baseID.substring(4,6));
		}
	}

	divRef = document.getElementById(baseID);
	if (selectX >= 0 && selectX < 49) {
		selectionRef = document.getElementById("x" + selectX + "y" + solGame.height[selectX]);
	} else if (selectX >= reserveStart && selectX < 99) {
		selectionRef = document.getElementById("open" + (selectX - reserveStart));
	} else if (selectX == 99) {
		selectionRef = document.getElementById("waste" + solGame.wasteSize);
	}
	
	if (!solGame.gameActive) {
		if (baseStatFile != "seriesPlay") {
			updateStatus("The game has already ended!");
		}
	} else if (y >= 0 && solGame.height[x] == -1) {
		if (selectX == -1) {
			updateStatus("There are no cards in the empty tableau pile to interact.");
			event.preventDefault();
			event.stopPropagation();
		} else if (selectX == 99)  {
			if ((solGame.stockPile[solGame.wasteSize].rank == finalRank && emptyPileRefills == "finalRank") || emptyPileRefills == "anyCard") {
				recordMove();
				solGame.tableau[x][0] = solGame.stockPile[solGame.wasteSize];
				solGame.height[x] = 0;
				
				playSound(cardDown);
				deleteEntry();
				renderPlayarea();
				endingCheck();
			} else {
				if (emptyPileRefills == "none") {
					updateStatus("Invalid move. Empty tableau piles may not be filled");
				} else if (finalRank == "") {
					updateStatus("Invalid move. Empty tableau piles may not be filled, while foundation piles are empty");
				} else {
					updateStatus("Invalid move. " + finalRank + " required to fill an empty tableau pile");
				}
				deselectCard(selectionRef);
			}

		} else if (selectX >= reserveStart) {
			if (reserveTerrace) {
				updateStatus("Invalid move. No building onto the tableau from the reserve pool.");
				deselectCard(selectionRef);
			} else if ((solGame.reserveSlot[selectX-reserveStart].rank == finalRank && emptyPileRefills == "finalRank") || emptyPileRefills == "anyCard") {
				recordMove();
				solGame.height[x]++;
				solGame.tableau[x][0] = solGame.reserveSlot[selectX-reserveStart];
				solGame.reserveSlot[selectX-reserveStart] = null;
				
				playSound(cardDown);
				renderPlayarea();
				endingCheck();
			} else {
				if (emptyPileRefills == "none") {
					updateStatus("Invalid move. Empty tableau piles may not be filled");
				} else if (finalRank == "") {
					updateStatus("Invalid move. Empty tableau piles may not be filled, while foundation piles are empty");
				} else {
					updateStatus("Invalid move. " + finalRank + " required to fill an empty tableau pile");
				}
				deselectCard(selectionRef);
			}
			
		} else if (canFillColumn && ((solGame.tableau[selectX][solGame.height[selectX]-selectDepth].rank == finalRank && emptyPileRefills == "finalRank") || emptyPileRefills == "anyCard")) {
			recordMove();
			for (var z = 0; z <= selectDepth; z++) {
				yRef = solGame.height[selectX] - selectDepth + z;
				selectionRef = document.getElementById("x" + selectX + "y" + yRef);
			
				solGame.height[x]++;
				solGame.tableau[x][solGame.height[x]] = solGame.tableau[selectX][yRef];
				solGame.tableau[selectX][yRef] = null;
			}

			playSound(cardDown);
			renderPlayarea();
			endingCheck();
		} else {
			if (emptyPileRefills == "none") {
				updateStatus("Invalid move. Empty tableau piles may not be filled");
			} else if (finalRank == "") {
				updateStatus("Invalid move. Empty tableau piles may not be filled, while foundation piles are empty");
			} else if (!canFillColumn) {
				updateStatus("Invalid move. Movement capacity insufficient to fill an empty tableau pile");
			} else {
				updateStatus("Invalid move. " + finalRank + " required to fill an empty tableau pile");
			}
			deselectAll();
			
			selectDepth = 0;
		}
		
		selectX = -1;
	} else if (selectX == -1) {
		if (golfGame) {
			if (!solGame.gameActive) {
				if (baseStatFile != "seriesPlay") {
					updateStatus("The game has already ended!");
				}
			} else if (y >= 0) {
				if (!rectangularTableau && solGame.obstructed[x][y] || (tableauShape < 2 && y < solGame.height[x])) {
					updateStatus("Only fully exposed cards are playable.");
				} else if (buildCheck(solGame.tableau[x][y],solGame.stockPile[solGame.wasteSize])) {
					recordMove();
					solGame.wasteSize++;
					solGame.stockPile[solGame.wasteSize] = solGame.tableau[x][y];
					solGame.tableau[x][y] = null;
					solGame.casualScore++;
					
					playSound(scoreCard);
					renderPlayarea();
					endingCheck();
				} else {
					updateStatus("Invalid move. " + buildTxt);
				}
			} else {
				if (buildCheck(solGame.reserveSlot[x],solGame.stockPile[solGame.wasteSize])) {
					recordMove();
					solGame.wasteSize++;
					solGame.stockPile[solGame.wasteSize] = solGame.reserveSlot[x];
					solGame.reserveSlot[x] = null;
					solGame.casualScore++;
					
					playSound(scoreCard);
					renderPlayarea();
					endingCheck();
				} else {
					updateStatus("Invalid move. " + buildTxt);
				}
			}
		} else if (!rectangularTableau) {
			if (solGame.obstructed[x][y]) {
				updateStatus("Only fully exposed cards are playable.");
				event.preventDefault();
				event.stopPropagation();
			} else if (solGame.tableau[x][y].rank == "10" && scoringModel == "pairAdd10butSelf") {
				updateStatus("This card has no valid mates!");
				event.preventDefault();
				event.stopPropagation();
			} else if (solGame.tableau[x][y].rank == "King" && scoringModel == "pairAdd13") {
				recordMove();
				solGame.tableau[x][y] = null;
				solGame.casualScore++;
				
				playSound(scoreCard);
				renderPlayarea();
				endingCheck();
				
				event.preventDefault();
				event.stopPropagation();
			} else if (solGame.tableau[x][y].rank == "Ace" && scoringModel == "pairAdd15") {
				recordMove();
				solGame.tableau[x][y] = null;
				solGame.casualScore++;
				
				playSound(scoreCard);
				renderPlayarea();
				endingCheck();
				
				event.preventDefault();
				event.stopPropagation();
			} else {
				selectX = x;
				selectCard(divRef);
			}
		} else {
			var freeSpace, spaceNeeded;
			selectDepth = solGame.height[x] - y;
			spaceNeeded = selectDepth + 1;
			freeSpace = (tableauMovement == "oneCard" ? 1 : Infinity);
			selectX = x;
			
			for (var k = 0; k < reserveReusable; k++) {
				if (!solGame.reserveSlot[k]) {
					freeSpace++;
				}
			}
			
			if (emptyPileRefills == "anyCard") {
				for (var m = 0; m < tableauWidth; m++) {
					if (solGame.height[m] < 0) {
						freeSpace = freeSpace * freeSpaceMult;
					}
				}
			}
			
			if (selectX >= 0 && spaceNeeded > freeSpace) {
				if (tableauMovement == "oneCard" && emptyPileRefills != "anyCard" && reserveReusable == 0) {
					updateStatus("Multiple cards may not be moved at once.");
				} else {
					updateStatus("That selection requires moving " + spaceNeeded + " cards. You only have enough space to move " + freeSpace + ".");
				}

				selectDepth = 0;
				selectX = -1;
				event.preventDefault();
				event.stopPropagation();
			} else if (solGame.tableau[x][y].rank == "10" && scoringModel == "pairAdd10butSelf") {
				updateStatus("This card has no valid mates!");

				selectDepth = 0;
				selectX = -1;
				event.preventDefault();
				event.stopPropagation();
			} else if (solGame.tableau[x][y].rank == "King" && scoringModel == "pairAdd13") {
				recordMove();
				solGame.tableau[x][y] = null;
				solGame.height[x]--;
				solGame.casualScore++;
				
				playSound(scoreCard);
				renderPlayarea();
				endingCheck();
				
				event.preventDefault();
				event.stopPropagation();
			} else if (solGame.tableau[x][y].rank == "Ace" && scoringModel == "pairAdd15") {
				recordMove();
				solGame.tableau[x][y] = null;
				solGame.height[x]--;
				solGame.casualScore++;
				
				playSound(scoreCard);
				renderPlayarea();
				endingCheck();
				
				event.preventDefault();
				event.stopPropagation();
			}
			
			canFillColumn = (spaceNeeded * freeSpaceMult <= freeSpace || emptyPileRefills != "anyCard");
			
			switch(tableauMovement) {
				case "yukonStyle":
					for (var j = solGame.height[x]; j > y; j--) {
						if (j <= solGame.downturn[x]) {
							updateStatus("You can select multiple cards, as long as no face-down cards are involved.");
							
							selectDepth = 0;
							selectX = -1;
							event.preventDefault();
							event.stopPropagation();
							break;
						}
					}
					break;
				case "spiderStyle":
					for (var j = solGame.height[x]; j > y; j--) {
						if (j <= solGame.downturn[x] || !buildCheck(solGame.tableau[x][j-1],solGame.tableau[x][j],"suit")) {
							updateStatus("You can select multiple cards, but only if they form a single-suit build.");
							
							selectDepth = 0;
							selectX = -1;
							event.preventDefault();
							event.stopPropagation();
							break;
						}
					}
					break;
				case "taranStyle":
					for (var j = solGame.height[x]; j > y; j--) {
						if (j <= solGame.downturn[x] || !buildCheck(solGame.tableau[x][j-1],solGame.tableau[x][j],"color")) {
							updateStatus("You can select multiple cards, but only if they form a single-color build.");
							
							selectDepth = 0;
							selectX = -1;
							event.preventDefault();
							event.stopPropagation();
							break;
						}
					}
					break;
				case "allOrNothing":
					if (y > solGame.downturn[x] && y < solGame.height[x]) {
						updateStatus("Only single cards or entire face-up tableau piles may be moved at once.");
						
						selectDepth = 0;
						selectX = -1;
						event.preventDefault();
						event.stopPropagation();
						break;
					}
					break;
				default:
					for (var j = solGame.height[x]; j > y; j--) {
						if (j <= solGame.downturn[x] || !buildCheck(solGame.tableau[x][j-1],solGame.tableau[x][j],null)) {
							if ((tableauMovement == "oneCard" && emptyPileRefills != "anyCard" && reserveReusable == 0) || tableauBuilding == "none") {
								updateStatus("Multiple cards may not be moved at once.");
							} else {
								updateStatus("You can select multiple cards, but only if they form a build.");
							}
							
							selectDepth = 0;
							selectX = -1;
							event.preventDefault();
							event.stopPropagation();
							break;
						}
					}
					break;
			}
			
			if (selectX >= 0) {
				for (var j = solGame.height[x]; j >= y; j--) {
					divRef = document.getElementById("x" + x + "y" + j);
					selectCard(divRef);
				}
				
				KAbuild = validateKAcombo(x,y);
			}
		}
	} else if (x == selectX) {
		for (var z = 0; z <= selectDepth; z++) {
			yRef = solGame.height[selectX] - selectDepth + z;
			selectionRef = document.getElementById("x" + selectX + "y" + yRef);
			deselectCard(selectionRef);
		}

		selectDepth = 0;
		selectX = -1;
		event.preventDefault();
		event.stopPropagation();
	} else if (selectX >= 99) {
		if (pairingGame && !rectangularTableau && !solGame.obstructed[x][y] && pairCheck(solGame.tableau[x][y],solGame.stockPile[solGame.wasteSize])) {
			recordMove();
			solGame.tableau[x][y] = null;
			solGame.casualScore++;
			
			deleteEntry();
			if (scoreStockCards) {
				solGame.casualScore++;
			}
			
			playSound(cardDown);
			playSound(scoreCard);
			renderPlayarea();
			endingCheck();
		} else if (pairingGame && rectangularTableau && pairCheck(solGame.tableau[x][solGame.height[x]],solGame.stockPile[solGame.wasteSize])) {
			recordMove();
			solGame.tableau[x][solGame.height[x]] = null;
			solGame.height[x]--;
			solGame.casualScore++;
			
			deleteEntry();
			if (scoreStockCards) {
				solGame.casualScore++;
			}
			
			playSound(cardDown);
			playSound(scoreCard);
			renderPlayarea();
			endingCheck();
		} else if (!pairingGame && solGame.height[x] + 1 >= heightLimit) {
			updateStatus("Invalid move. Tableau piles can have a maximum of "+heightLimit+" cards.");
			deselectCard(selectionRef);
		} else if (buildCheck(solGame.tableau[x][solGame.height[x]],solGame.stockPile[solGame.wasteSize])) {
			recordMove();
			solGame.height[x]++;
			solGame.tableau[x][solGame.height[x]] = solGame.stockPile[solGame.wasteSize];
			deleteEntry();
			
			playSound(cardDown);
			renderPlayarea();
			endingCheck();
		} else {
			updateStatus("Invalid move. " + buildTxt);
			deselectCard(selectionRef);
		}
	
		selectDepth = 0;
		selectX = -1;
		event.preventDefault();
		event.stopPropagation();
	} else if (selectX >= reserveStart) {
		if (pairingGame && !rectangularTableau && !solGame.obstructed[x][y] && pairCheck(solGame.tableau[x][y],solGame.reserveSlot[selectX-reserveStart])) {
			recordMove();
			solGame.tableau[x][y] = null;
			solGame.casualScore++;
			solGame.reserveSlot[selectX-reserveStart] = null;
			solGame.casualScore++;
			
			playSound(cardDown);
			playSound(scoreCard);
			renderPlayarea();
			endingCheck();
		} else if (pairingGame && rectangularTableau && pairCheck(solGame.tableau[x][solGame.height[x]],solGame.reserveSlot[selectX-reserveStart])) {
			recordMove();
			solGame.tableau[x][solGame.height[x]] = null;
			solGame.height[x]--;
			solGame.casualScore++;
			solGame.reserveSlot[selectX-reserveStart] = null;
			solGame.casualScore++;
			
			playSound(cardDown);
			playSound(scoreCard);
			renderPlayarea();
			endingCheck();
		} else if (reserveTerrace) {
			updateStatus("Invalid move. No building onto the tableau from the reserve pool");
			deselectCard(selectionRef);
		} else if (!pairingGame && solGame.height[x] + 1 >= heightLimit) {
			updateStatus("Invalid move. Tableau piles can have a maximum of "+heightLimit+" cards.");
			deselectCard(selectionRef);
		} else if (buildCheck(solGame.tableau[x][solGame.height[x]],solGame.reserveSlot[selectX-reserveStart])) {
			recordMove();
			solGame.height[x]++;
			solGame.tableau[x][solGame.height[x]] = solGame.reserveSlot[selectX-reserveStart];
			solGame.reserveSlot[selectX-reserveStart] = null;
			
			playSound(cardDown);
			renderPlayarea();
			endingCheck();
		} else {
			updateStatus("Invalid move. " + buildTxt);
			deselectCard(selectionRef);
		}
	
		selectDepth = 0;
		selectX = -1;
		event.preventDefault();
		event.stopPropagation();
	} else if (pairingGame && !rectangularTableau && !solGame.obstructed[x][y] && pairCheck(solGame.tableau[x][y],solGame.tableau[selectX][solGame.height[selectX]])) {
		recordMove();
		solGame.tableau[x][y] = null;
		solGame.casualScore++;
		solGame.tableau[selectX][solGame.height[selectX]] = null;
		solGame.casualScore++;
		
		playSound(cardDown);
		playSound(scoreCard);
		renderPlayarea();
		endingCheck();
		event.preventDefault();
		event.stopPropagation();
	} else if (pairingGame && rectangularTableau && pairCheck(solGame.tableau[x][solGame.height[x]],solGame.tableau[selectX][solGame.height[selectX]])) {
		recordMove();
		solGame.tableau[x][solGame.height[x]] = null;
		solGame.height[x]--;
		solGame.casualScore++;
		solGame.tableau[selectX][solGame.height[selectX]] = null;
		solGame.height[selectX]--;
		solGame.casualScore++;
		
		playSound(cardDown);
		playSound(scoreCard);
		renderPlayarea();
		endingCheck();
		event.preventDefault();
		event.stopPropagation();
	} else if (!pairingGame && solGame.height[x] + selectDepth + 1 >= heightLimit) {
		updateStatus("Invalid move. Tableau piles can have a maximum of "+heightLimit+" cards.");
		deselectCard(selectionRef);
		
		selectDepth = 0;
		selectX = -1;
		event.preventDefault();
		event.stopPropagation();
	} else if (buildCheck(solGame.tableau[x][solGame.height[x]],solGame.tableau[selectX][solGame.height[selectX]-selectDepth])) {
		recordMove();
		for (var z = 0; z <= selectDepth; z++) {
			yRef = solGame.height[selectX] - selectDepth + z;
			selectionRef = document.getElementById("x" + selectX + "y" + yRef);
		
			solGame.height[x]++;
			solGame.tableau[x][solGame.height[x]] = solGame.tableau[selectX][yRef];
			solGame.tableau[selectX][yRef] = null;
		}
		
		playSound(cardDown);
		renderPlayarea();
		endingCheck();
		event.preventDefault();
		event.stopPropagation();
	} else {
		updateStatus("Invalid move. " + buildTxt);
		deselectAll();
		
		selectDepth = 0;
		selectX = -1;
		event.preventDefault();
		event.stopPropagation();
	}
}

/* ------------------------------------------------------------------------ */

function readKeyInput(e) {
	e = e || event;
	
	var keyPressed = e.key.toLowerCase();
	
	switch (keyPressed) {
		case "f1":
			toggleHelp();
			break;
		case "f2":
			try {
				finishSeriesGame();
			} catch {
				newGame(false,true);
			}
			break;
		case "f3":
			findObj = document.getElementById("restartGame");
			if (findObj && !findObj.disabled) {
				restartGame(false);
			} else {
				updateStatus("Restart functionality is not available for this game.");
			}
			break;
		case "q":
			try {
				if (e.ctrlKey) {
					autoFinish();
				}
			} catch {
				updateStatus("Autobuild is available in games where foundation piles can be built up one card at a time.");
				
				findObj = document.getElementById("autoBuild");
				if (findObj) {
					findObj.disabled = true;
					findObj.style.display = "none";
				}
			}
			break;
		case "z":
			if (e.ctrlKey) {
				findObj = document.getElementById("undoMove");
				if (findObj) {
					undoMove();
				} else {
					updateStatus("Undo functionality is not available for this game.");
				}
			}
			break;
	}
}

function loopThruAces() {
	var workCard = assignSeedCard();
	if (scoringModel.startsWith("halfNhalf")) {
		while ((acesFound < startingCards && workCard.rank == baseRank) || (kingsFound < startingCards-wizardDecks*2 && workCard.rank == finalRank)) {
			if (workCard.rank == baseRank) {
				if (foundationCheck(solGame.foundationPile[acesFound],workCard,false)) {
					solGame.foundationPile[acesFound] = workCard;
					solGame.casualScore++;

					acesFound++;
					workCard = assignSeedCard();
				} else {
					break;
				}
			} else {
				var useIndex = kingsFound + wizardDecks*2;
				
				if (foundationCheck(solGame.foundationPile[useIndex],workCard,true)) {
					solGame.foundationPile[useIndex] = workCard;
					solGame.casualScore++;

					kingsFound++;
					workCard = assignSeedCard();
				} else {
					break;
				}
			}
		}
	} else {
		while (acesFound < startingCards && workCard.rank == baseRank) {
			solGame.foundationPile[acesFound] = workCard;
			solGame.casualScore++;

			acesFound++;
			workCard = assignSeedCard();
		}
	}
	
	return workCard;
}

function newGame(greetings, newSeed) {
	var imgRef, passInvalid, message, downturnLoop;
	
	if (newSeed) {
		message = "Abort this game and start a new game?";
	} else {
		message = "Inputting in a password will end this game. Confirm?";
		if (baseStatFile == "seriesPlay") {
			undoCount = 1;
		}
	}
	
	passInvalid = false;
	oldPassword = seedPassword;
	
	if (selectX != -1) {
		updateStatus("A new game may not be started while there is a card selected.");
	} else if (solGame.totalMoves == 0) {
		solGame.gameActive = false;
	} else if (solGame.gameActive && confirm(message)) {
		playSound(gameLostSnd);
		solGame.gameActive = false;
	}
	
	passField = document.getElementById("password");

	if (maxScore <= 0) {
		updateStatus("Impossible scenario detected. Deal sequence aborted.");
		
		document.getElementById("newGame").disabled = true;
		document.getElementById("restartGame").disabled = true;
	} else if (solGame.gameActive) {
		if (passField) {
			seedPassword = oldPassword;
			passField.value = seedPassword;
		}
	} else {
		cardsDealt = 0;
		acesFound = 0;
		kingsFound = 0;
		resetInternals();
		
		if (baseStatFile == "seriesPlay" && !newSeed) {
			passField.value = seriesPassword;
		}
		
		playDeck = new solDeck(wizardDecks);
		var cardCapacity = playDeck.cards.length;
		
		if (newSeed) {
			shuffleDeck(wizardDecks);
		} else if (!readPass(wizardDecks)) {
			passInvalid = true;
			shuffleDeck(wizardDecks);
		}

		// Reset tableau
		for (var y = 0; y < 52*wizardDecks; y++) {
			for (var x = 0; x < tableauWidth; x++) {
				solGame.tableau[x][y] = null;
				solGame.downturn[x] = 0;
			}
		}
		
		
		//Empties out the foundation piles
		for (var i = 0; i < wizardDecks * 4; i++) {
			solGame.foundationPile[i] = null;
		}
		
		//If configured, sends the first card to the foundation pile, and sets the base rank.
		if (allowAnyBaseRank) {
			if (startingCards > 0) {
				solGame.foundationPile[0] = assignSeedCard();
				setBaseRank(solGame.foundationPile[0].rank);
				solGame.casualScore++;
				acesFound++;
			} else {
				setBaseRank("");
			}
		}
		
		// Sets up the reserve pool
		reserveFound = Math.max(maxReserve,prefilledReserve,reserveFound);
		for (var i = 0; i < reserveFound; i++) {
			if (stockDealTo == 5) {
				solGame.reserveSlot[i] = null;
				
				for (var j = 0; j < reserveStacked.length; j++) {
					if (i == reserveStacked[j]) {
						solGame.reserveSlot[i] = loopThruAces();
					}
				}
			} else {
				if (cardsDealt < cardCapacity && i < prefilledReserve) {
					solGame.reserveSlot[i] = loopThruAces();
				} else {
					solGame.reserveSlot[i] = null;
				}
			}
		}
		
		downturnLoop = downturnDepth.length;

		// Sets up the tableau
		if (tableauShape == "mount") {
			var repeatX = tableauDepth - 1;
			
			//Mountain tableau - So called because the cards all share a single base at start
			for (var y = 0; y < tableauDepth; y++) {
				var minX = Math.ceil((tableauDepth - y) / 2) - 1;
				var maxX = minX + y;
				
				for (var x = 0; x < mountainWidth; x++) {
					if (cardsDealt < cardCapacity && (x % repeatX) >= minX && (x % repeatX) <= maxX && x < mountainWidth - (y < tableauDepth-1 ? 1 : 0)) {
						newCard = assignSeedCard();
						solGame.tableau[x][y] = newCard;
						solGame.downturn[x] = Math.min(y,downturnDepth[x % downturnLoop]);
						solGame.obstructed[x][y] = (y < tableauDepth-1);
					}
				}
			}
		} else if (tableauShape == "parallel") {
			//Parallelogram tableau - Unique shape that slants what would otherwise be a rectangular tableau
			for (var y = 0; y < tableauDepth; y++) {
				var minX = Math.ceil((tableauDepth - y) / 2) - 1;
				var maxX = minX + tableauWidth;
				
				for (var x = minX; x < maxX; x++) {
					if (cardsDealt < cardCapacity) {
						newCard = assignSeedCard();
						solGame.tableau[x][y] = newCard;
						solGame.downturn[x] = Math.min(y,downturnDepth[x % downturnLoop]);
						solGame.obstructed[x][y] = (y < tableauDepth-1);
					}
				}
			}
		} else if (tableauShape == "finalSeams") {
			//Unique tableau shape that causes the final rank card (usually a King) to start a fresh tableau pile
			for (var x = 0; x < wizardDecks*4+1; x++) {
				for (var y = 0; y < maxScore; y++) {
					if (cardsDealt < maxScore || newCard != null) {
						if (newCard == null) {
							newCard = loopThruAces();
						}

						if (newCard != null) {
							if (newCard.rank != finalRank || y == 0) {
								solGame.tableau[x][y] = newCard;
								newCard = null;
							} else {
								break;
							}
						}
					}
				}
			}
		} else if (tableauStructure) {
			//Custom tableau (the Override field was valid)
			for (var y = 0; y < tableauDepth; y++) {
				for (var x = 0; x < tableauWidth; x++) {
					if (cardsDealt < cardCapacity && y < tableauStructure[x]) {
						solGame.tableau[x][y] = loopThruAces();
						solGame.downturn[x] = Math.min(y,downturnDepth[x % downturnLoop]);
					}
				}
			}
		} else if (tableauShape == "fan") {
			//Fanned tableau-- piles get cards one at a time
			for (var x = 0; x < tableauWidth; x++) {
				for (var y = 0; y < tableauDepth; y++) {
					if (cardsDealt < cardCapacity) {
						solGame.tableau[x][y] = loopThruAces();
						solGame.downturn[x] = Math.min(y,downturnDepth[x % downturnLoop]);
					}
				}
			}
		} else if (tableauShape == "trape") {
			//Triangular/Trapazoidal tableau
			for (var y = 0; y < tableauWidth+tableauDepth; y++) {
				for (var x = 0; x < tableauWidth; x++) {
					if (cardsDealt < wizardDecks*(52+totalJokers) && y <= x + tableauDepth) {
						solGame.tableau[x][y] = loopThruAces();
						solGame.downturn[x] = Math.min(y,downturnDepth[x % downturnLoop]);
					}
				}
			}
		} else if (tableauShape == "trapeRev") {
			//Reverse Trapazoidal tableau
			for (var y = 0; y < tableauWidth+tableauDepth; y++) {
				for (var x = 0; x < tableauWidth; x++) {
					if (cardsDealt < wizardDecks*(52+totalJokers) && y < tableauWidth - x + tableauDepth) {
						solGame.tableau[x][y] = loopThruAces();
						solGame.downturn[x] = Math.min(y,downturnDepth[x % downturnLoop]);
					}
				}
			}
		} else {
			//Rectangular tableau
			if (challengeDealing) {
				// Challenge FreeCell-like dealing
				var handicap = 0, testCard;

				for (var y = 1; y < 7; y++) {
					for (var x = 0; x < 8; x++) {
						if (cardsDealt < cardCapacity) {
							testCard = assignSeedCard();
							while (testCard && (getRank(testCard) <= Math.ceil(tableauWidth/4/wizardDecks)) && cardsDealt <= wizardDecks*52) {
								solGame.tableau[handicap][0] = testCard;
								testCard = assignSeedCard();
								handicap++;
							}
							
							if (testCard && cardsDealt <= wizardDecks*(52+totalJokers)) {
								solGame.tableau[x][y] = testCard;
								solGame.downturn[x] = Math.min(y,downturnDepth[x % downturnLoop]);
							}
						}
					}
				}
			} else {
				// Regular dealing
				for (var y = 0; y < tableauDepth; y++) {
					for (var x = 0; x < tableauWidth; x++) {
						if (cardsDealt < cardCapacity) {
							solGame.tableau[x][y] = loopThruAces();
							solGame.downturn[x] = Math.min(y,downturnDepth[x % downturnLoop]);
						}
					}
				}
			}
		}
		
		if (forceFinalBottom) {
			//Re-arranges the tableau so that the final ranks are on the bottom, if activated
			for (var x = 0; x < tableauWidth; x++) {
				affPile = [];
				affCount = 0;

				// Stage 1: Tally the Final Rank cards, preserving order in the process.
				for (var y = 0; y < tableauDepth; y++) {
					if (solGame.tableau[x][y]) {
						if (solGame.tableau[x][y].rank == finalRank) {
							affPile[affCount] = solGame.tableau[x][y];
							affCount++;
						}
					}
				}
				
				//Stage 2: Tally the rest of the cards, preserving order as before.
				for (var y = 0; y < tableauDepth; y++) {
					if (solGame.tableau[x][y]) {
						if (solGame.tableau[x][y].rank != finalRank) {
							affPile[affCount] = solGame.tableau[x][y];
							affCount++;
						}
					}
				}
				
				//Stage 3: Apply the updated stack of cards
				for (var y = 0; y < tableauDepth; y++) {
					if (solGame.tableau[x][y]) {
						solGame.tableau[x][y] = affPile[y];
					}
				}
			}
		}
		
		//Empties out the waste pile and create a stock pile
		solGame.stockRemain = cardCapacity - cardsDealt;
		solGame.wasteSize = -1;
		if (golfGame) {
			if (solGame.stockRemain > 0) {
				solGame.wasteSize++;
				solGame.stockPile[0] = assignSeedCard();
				solGame.stockRemain--;
			}
		} else if (stockDealTo >= 0 && stockDealTo < 2) {
			if (maxRedeals < 0) {
				solGame.redeals = Infinity;
			} else {
				solGame.redeals = maxRedeals;
			}
			var acesAlreadyFound = acesFound;
			for (var i = 0; i < solGame.stockRemain; i++) {
				solGame.stockPile[i] = loopThruAces();
			}
			solGame.stockRemain -= acesFound - acesAlreadyFound;
		} else if (startingCards >= 4) {
			var modifyCount = 0;
			
			if (!scoringModel.startsWith("halfNhalf")) {
				while (cardsDealt < wizardDecks*52 && acesFound < foundationPiles) {
					newCard = assignSeedCard();
					if (newCard.rank == baseRank) {
						solGame.foundationPile[acesFound] = newCard;
						solGame.casualScore++;
						solGame.stockRemain--;
						
						acesFound++;
						modifyCount++;
					}
				}
			}
			
			cardsDealt = cardCapacity - solGame.stockRemain - modifyCount;
		}
		
		if (startingCards >= 4) {
			handicapCards = startingCards;
		} else {
			handicapCards = 0;
		}
		
		renderPlayarea();
		
		if (greetings) {
			var title = baseStatFile.charAt(0).toUpperCase()+baseStatFile.substring(1)+" Solitaire";
			
			if (baseStatFile == "seriesPlay") {
				title = seriesName;
				if (seriesName.search(" ") < 0) { 
					title = title + " Solitaire";
				}
			} else if (baseStatFile == "wizard") {
				title = "Solitaire Wizard";
			} else if (overrideTitle != "") {
				title = overrideTitle;
			}
			
			updateStatus("Welcome to "+title+".");
		} else if (!newSeed) {
			if (passInvalid) {
				updateStatus("Not a valid password. New game started");
			} else {
				updateStatus("Password successful");
				solGame.recordWin = false;
				solGame.recordPlay = false;
			}
		} else {
			updateStatus("Game started");
		}
		
		endingCheck();
		if (baseStatFile == "seriesPlay") {
			saveSeriesFile(false);
		}
	}
}
