var finishPtr;
var KAbuild = false;
var maxScore = 52;
var foundationPiles = 24;
var foundationsReusable = false;
var allowFoundationWrapping = false;
var buildFoundString = "";
setBaseRank("Ace");

function foundationCheck(objA, objB, reverse) {
	var buildLegal = false;
	var buildDirect = 1;
	if (scoringModel.startsWith("halfNhalf") && reverse) {
		buildDirect *= -1;
	}
	
	if (objA == null && baseRank == "" && buildDirect > 0) {
		setBaseRank(objB.rank);
		buildLegal = true;
	}
	
	if (objA == null && objB.rank == baseRank && buildDirect > 0) {
		var limitSuits = wizardDecks/2;
		var activeSuitCount = 0;
		
		if (scoringModel == "halfNhalfSuit") {
			for (var f = 0; f < foundationPiles/2; f++) {
				if (solGame.foundationPile[f] && solGame.foundationPile[f].suit == objB.suit) {
					activeSuitCount++;
				}
			}
			
			if (activeSuitCount >= limitSuits) {
				buildFoundString = "No more foundation piles can start with this suit in the ascending direction.";
				return false;
			}
		} else if (scoringModel == "halfNhalfColor") {
			for (var f = 0; f < foundationPiles/2; f++) {
				if (solGame.foundationPile[f] && getColor(solGame.foundationPile[f]) == getColor(objB)) {
					activeSuitCount++;
				}
			}
			
			if (activeSuitCount >= limitSuits*2) {
				buildFoundString = "No more foundation piles can start with this color in the ascending direction.";
				return false;
			}
		} else if (scoringModel == "halfNhalfColorAlt") {
			for (var f = 0; f < foundationPiles/2; f++) {
				if (solGame.foundationPile[f] && 
					((distFromBase(solGame.foundationPile[f],baseRank,1) % 2 == 0 && getColor(solGame.foundationPile[f]) == getColor(objB)) ||
					(distFromBase(solGame.foundationPile[f],baseRank,1) % 2 == 1 && getColor(solGame.foundationPile[f]) != getColor(objB)))) {
					activeSuitCount++;
				}
			}
			
			if (activeSuitCount >= limitSuits*2) {
				buildFoundString = "No more foundation piles can start with this color in the ascending direction.";
				return false;
			}
		}
		
		buildLegal = true;
	} else if (objA == null && objB.rank == finalRank && buildDirect < 0) {
		var limitSuits = wizardDecks/2;
		var activeSuitCount = 0;
		
		if (scoringModel == "halfNhalfSuit") {
			for (var f = foundationPiles/2; f < foundationPiles; f++) {
				if (solGame.foundationPile[f] && solGame.foundationPile[f].suit == objB.suit) {
					activeSuitCount++;
				}
			}
			
			if (activeSuitCount >= limitSuits) {
				buildFoundString = "No more foundation piles can start with this suit in the descending direction.";
				return false;
			}
		} else if (scoringModel == "halfNhalfColor") {
			for (var f = foundationPiles/2; f < foundationPiles; f++) {
				if (solGame.foundationPile[f] && getColor(solGame.foundationPile[f]) == getColor(objB)) {
					activeSuitCount++;
				}
			}
			
			if (activeSuitCount >= limitSuits*2) {
				buildFoundString = "No more foundation piles can start with this color in the descending direction.";
				return false;
			}
		} else if (scoringModel == "halfNhalfColorAlt") {
			for (var f = foundationPiles/2; f < foundationPiles; f++) {
				if (solGame.foundationPile[f] && 
					((distFromBase(solGame.foundationPile[f],finalRank,-1) % 2 == 0 && getColor(solGame.foundationPile[f]) == getColor(objB)) ||
					(distFromBase(solGame.foundationPile[f],finalRank,-1) % 2 == 1 && getColor(solGame.foundationPile[f]) != getColor(objB)))) {
					activeSuitCount++;
				}
			}
			
			if (activeSuitCount >= limitSuits*2) {
				buildFoundString = "No more foundation piles can start with this color in the descending direction.";
				return false;
			}
		}
		
		buildLegal = true;
	} else if (!allowFoundationWrapping && objA != null && ((objA.rank == finalRank && buildDirect > 0) ||
		(objA.rank == baseRank && buildDirect < 0))) {
		buildFoundString = "This foundation pile can accept no more cards.";
		return false;
	}
	
	if (scoringModel.startsWith("buildUp")) {
		buildFoundString = "Build up foundations ";
	} else if (buildDirect > 0) {
		buildFoundString = "Build up this foundation ";
	} else {
		buildFoundString = "Build down this foundation ";
	}
	
	if (scoringModel == "buildUpSuit" || scoringModel == "halfNhalfSuit") {
		if (objA != null && objA.suit == objB.suit) {
			if (rankValue[getRank(objA)] + buildDirect == rankValue[getRank(objB)]) {
				buildLegal = true;
			}
			
			if (objA.rank == "King" && objB.rank == "Ace" && buildDirect == 1) {
				buildLegal = true;
			} else if (objA.rank == "Ace" && objB.rank == "King" && buildDirect == -1) {
				buildLegal = true;
			}
		}
		
		buildFoundString += "by suit";
	} else if (scoringModel == "buildUpColor" || scoringModel == "halfNhalfColor") {
		if (objA != null && getColor(objA) == getColor(objB)) {
			if (rankValue[getRank(objA)] + buildDirect == rankValue[getRank(objB)]) {
				buildLegal = true;
			}
			
			if (objA.rank == "King" && objB.rank == "Ace" && buildDirect == 1) {
				buildLegal = true;
			} else if (objA.rank == "Ace" && objB.rank == "King" && buildDirect == -1) {
				buildLegal = true;
			}
		}
		
		buildFoundString += "by color";
	} else if (scoringModel == "buildUpColorAlt" || scoringModel == "halfNhalfColorAlt") {
		if (objA != null && getColor(objA) != getColor(objB)) {
			if (rankValue[getRank(objA)] + buildDirect == rankValue[getRank(objB)]) {
				buildLegal = true;
			}
			
			if (objA.rank == "King" && objB.rank == "Ace" && buildDirect == 1) {
				buildLegal = true;
			} else if (objA.rank == "Ace" && objB.rank == "King" && buildDirect == -1) {
				buildLegal = true;
			}
		}
		
		buildFoundString += "by alternating colors";
	} else if (scoringModel == "buildUpAnySuit" || scoringModel == "halfNhalfAnySuit") {
		if (objA != null) {
			if (rankValue[getRank(objA)] + buildDirect == rankValue[getRank(objB)]) {
				buildLegal = true;
			}
			
			if (objA.rank == "King" && objB.rank == "Ace" && buildDirect == 1) {
				buildLegal = true;
			} else if (objA.rank == "Ace" && objB.rank == "King" && buildDirect == -1) {
				buildLegal = true;
			}
		}
		
		buildFoundString += "regardless of suit";
	} else {
		return false;
	}
	
	if (buildDirect > 0) {
		buildFoundString += " starting with the " + baseRank;
	} else {
		buildFoundString += " starting with the " + finalRank;
	}
	
	return buildLegal;
}

function playFoundation(event) {
	var selectionRef, foundationRef;
	var baseID, whichPile;
	var someMovesInvalid = false;
	
	baseID = this.id;
	whichPile = baseID.substring(4,6);
	foundationRef = document.getElementById(baseID);
	
	if (!solGame.gameActive) {
		updateStatus("The game has already ended!");
	} else if (selectX == -1) {
		if (!foundationsReusable) {
			updateStatus("Cards in the foundation piles are not reusable");
		} else if (solGame.foundationPile[whichPile] == null) {
			updateStatus("You cannot select an empty foundation pile");
		}
	} else if (scoringModel == "buildKASpider") {
		if (KAbuild) {
			if (solGame.foundationPile[whichPile] == null) {
				recordMove();
				solGame.foundationPile[whichPile] = solGame.tableau[selectX][solGame.height[selectX]];
				for (d = 0; d < 13; d++) {
					heightRef = solGame.height[selectX] - d;
					solGame.tableau[selectX][heightRef] = null;
				}
				renderPlayarea();
				endingCheck();
				
				playSound(cardDown);
				playSound(scoreCard);
				selectDepth = 0;
				selectX = -1;
			} else {
				updateStatus("A " + finalRank + "-" + baseRank + " build must be moved to an empty foundation pile");
			}
		} else {
			for (var z = 0; z <= selectDepth; z++) {
				yRef = solGame.height[selectX] - selectDepth + z;
				selectionRef = document.getElementById("x" + selectX + "y" + yRef);
				deselectCard(selectionRef);
			}
				
			updateStatus("Invalid move. Only full " + finalRank + "-" + baseRank + " builds may be moved to a foundation pile");
			
			selectDepth = 0;
			selectX = -1;
		}
	} else if (selectX == 99) {
		selectionRef = document.getElementById("waste" + solGame.wasteSize);
		deselectCard(selectionRef);
		
		if (foundationCheck(solGame.foundationPile[whichPile],solGame.stockPile[solGame.wasteSize],whichPile >= foundationPiles/2)) {
			recordMove();
			updateStatus("&emsp;");
			solGame.foundationPile[whichPile] = solGame.stockPile[solGame.wasteSize];
			deleteEntry();
			
			solGame.casualScore++;
			renderPlayarea();
			playSound(scoreCard);
		} else {
			updateStatus("Invalid move. "+buildFoundString);
		}
		
		selectX = -1;
		endingCheck();
	} else if (selectX >= reserveStart) {
		var reserveID = selectX - reserveStart;
	
		selectionRef = document.getElementById("open" + reserveID);
		deselectCard(selectionRef);

		if (foundationCheck(solGame.foundationPile[whichPile],solGame.reserveSlot[reserveID],whichPile >= foundationPiles/2)) {
			recordMove();
			updateStatus("&emsp;");
			solGame.foundationPile[whichPile] = solGame.reserveSlot[reserveID];
			solGame.reserveSlot[reserveID] = null;

			solGame.casualScore++;
			renderPlayarea();
			playSound(scoreCard);
		} else {
			updateStatus("Invalid move. "+buildFoundString);
		}
		
		selectX = -1;
		endingCheck();
	} else {
		if (foundationCheck(solGame.foundationPile[whichPile],solGame.tableau[selectX][solGame.height[selectX]],whichPile >= foundationPiles/2)) {
			recordMove();
			for (var z = 0; z <= selectDepth; z++) {
				yRef = solGame.height[selectX] - z;
				selectionRef = document.getElementById("x" + selectX + "y" + yRef);

				if (foundationCheck(solGame.foundationPile[whichPile],solGame.tableau[selectX][yRef],whichPile >= foundationPiles/2)) {
					solGame.foundationPile[whichPile] = solGame.tableau[selectX][yRef];
					solGame.tableau[selectX][yRef] = null;
					solGame.casualScore++;
				} else {
					someMovesInvalid = true;
					break;
				}
			}

			solGame.tableau[selectX][solGame.height[selectX]] = null;
			renderPlayarea();
			
			if (someMovesInvalid) {
				updateStatus("Some cards could not be moved to foundation pile. "+buildFoundString);
			}
			playSound(cardDown);
			playSound(scoreCard);
			endingCheck();
		} else {
			deselectAll();
			
			updateStatus("Invalid move. "+buildFoundString);
		}
		
		selectDepth = 0;
		selectX = -1;
		document.getElementById("casualScore").innerHTML = solGame.casualScore;
	}
}

function autoFoundation(internalSelect, whichPile) {
	var selectionRef, foundationRef;
	var moveLegal = false;

	selectDepth = 0;

	selectX = internalSelect;

	foundationRef = document.getElementById("home" + whichPile);

	if (selectX == 99) {
		selectionRef = document.getElementById("waste" + solGame.wasteSize);
		
		if (solGame.wasteSize < 0) {
			//Failsafe in case waste pile is empty
		} else if (foundationCheck(solGame.foundationPile[whichPile],solGame.stockPile[solGame.wasteSize],whichPile >= foundationPiles/2)) {
			recordMove();
			updateStatus("&emsp;");
			solGame.foundationPile[whichPile] = solGame.stockPile[solGame.wasteSize];
			deleteEntry();
				
			solGame.casualScore++;
			renderPlayarea();
			moveLegal = true;
		}
		
		selectX = -1;

	} else if (selectX >= reserveStart) {
		var reserveID = selectX - reserveStart;
	
		selectionRef = document.getElementById("open" + reserveID);
		
		if (!solGame.reserveSlot[reserveID]) {
			//Failsafe in case slot is empty
		} else if (foundationCheck(solGame.foundationPile[whichPile],solGame.reserveSlot[reserveID],whichPile >= foundationPiles/2)) {
			recordMove();
			updateStatus("&emsp;");
			solGame.foundationPile[whichPile] = solGame.reserveSlot[reserveID];
			solGame.reserveSlot[reserveID] = null;
			
			solGame.casualScore++;
			renderPlayarea();
			moveLegal = true;
		}
		
		selectX = -1;

	} else {
		selectionRef = document.getElementById("x" + selectX + "y" + solGame.height[selectX]);
		deselectCard(selectionRef);
		
		if (foundationCheck(solGame.foundationPile[whichPile],solGame.tableau[selectX][solGame.height[selectX]],whichPile >= foundationPiles/2)) {
			updateStatus("&emsp;");
			recordMove();
			solGame.foundationPile[whichPile] = solGame.tableau[selectX][solGame.height[selectX]];
			solGame.tableau[selectX][solGame.height[selectX]] = null;
			solGame.height[selectX]--;
			
			solGame.casualScore++;
			renderPlayarea();
			moveLegal = true;
		}
		
		selectX = -1;
	}
	
	endingCheck();
	return moveLegal;
}

function roboBuild(pileCount, reserveCount, wastePresent) {
	var i, success = false;
	
	try {
		// Prioritize the Reserve Pool *if* any slots are reusable OR if it is stacked in any way
		autoRobo: {
			if (reserveCount > 0 && (reserveReusable > 0 || reserveStacked != null)) {
				for (var j = 0; j < reserveCount; j++) {
					if (solGame.reserveSlot[j] && (!solGame.reserveSlot[j+1] || !reserveStacked || newSubRestack(j+1))) {
						for (i = 0; i < foundationPiles; i++) {
							success = autoFoundation(j+reserveStart,i);
							
							if (success) {
								break autoRobo;
							}
						}
					}
				}
			}
			
			// Waste pile comes next
			if (wastePresent) {
				for (i = 0; i < foundationPiles; i++) {
					success = autoFoundation(99,i);
					
					if (success) {
						break autoRobo;
					}
				}
			}
			
			// Tableau next
			for (var x = 0; x < pileCount; x++) {
				if (solGame.height[x] >= 0) {
					for (i = 0; i < foundationPiles; i++) {
						success = autoFoundation(x,i);
						
						if (success) {
							break autoRobo;
						}
					}
				}
			}
			
			// Reserve Pool comes last, assuming neither of the previous two conditions were met
			if (reserveCount > 0) {
				for (var j = 0; j < reserveCount; j++) {
					if (solGame.reserveSlot[j] && (!solGame.reserveSlot[j+1] || !reserveStacked || newSubRestack(j+1))) {
						for (i = 0; i < foundationPiles; i++) {
							success = autoFoundation(j+reserveStart,i);
							
							if (success) {
								break autoRobo;
							}
						}
					}
				}
			}
		}
		
		if (solGame.gameActive) {
			updateStatus("Autobuilding cards...");
		}
		
		if (solGame.gameActive == false) {
			selectX = -1;
			clearInterval(finishPtr);
			finishPtr = null;
		} else if (success == false) {
			updateStatus("&emsp;");
			endingCheck();
			selectX = -1;
			clearInterval(finishPtr);
			finishPtr = null;
		}
	} catch(err) {
		selectX = -1;
		clearInterval(finishPtr);
		finishPtr = null;
		console.error(err);
	}
}

function autoFinish() {
	var findObj;
	
	if (!scoringModel.startsWith("buildUp") && !scoringModel.startsWith("halfNhalf")) {
		updateStatus("Autobuild is available in games where foundation piles can be built up one card at a time.");
		
		findObj = document.getElementById("autoBuild");
		if (findObj) {
			findObj.disabled = true;
			findObj.style.display = "none";
		}
	} else if (solGame.gameActive) {
		if (baseRank == "") {
			updateStatus("At least one card must be in the Foundation piles (to set a Base Rank) before Autobuild can be used.");
		} else if (!finishPtr) {
			var numPiles = 0;
			var numReserve = 0;
			var wastePresent = false;
			
			for (tx = 0; tx < 49; tx++) {
				findObj = document.getElementById("x"+tx+"y0");
				
				if (findObj) {
					numPiles++;
				} else {
					break;
				}
			}
			
			for (rs = 0; rs < 48; rs++) {
				findObj = document.getElementById("open"+rs);
				
				if (findObj) {
					numReserve++;
				} else {
					break;
				}
			}
			
			if (document.getElementById("waste0")) {
				wastePresent = true;
			}
			
			finishPtr = setInterval(function(){roboBuild(numPiles, numReserve, wastePresent)},25);
		}
	} else {
		updateStatus("The game has already ended!");
	}
}
