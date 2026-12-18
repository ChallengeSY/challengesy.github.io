skillBalance = ["Luck only", "Strongly favors luck", "Favors luck",
	"Slightly favors luck", "Even balance", "Slightly favors skill",
	"Favors skill", "Strongly favors skill", "Skill only"];

gameLibrary = [{game: "parallel15", weight: 1}];
excludeCt = gameLibrary.length;

function initLib() {
	document.getElementById("gameCount").innerHTML = gameLibrary.length - excludeCt;
}

function openMenu(submenu) {
	var subMenuArray = ['quick', 'free', 'series'];
	
	for (i = 0; i < subMenuArray.length; i++) {
		if (submenu == subMenuArray[i]) {
			document.getElementById(subMenuArray[i]).style.display = "";
		} else {
			document.getElementById(subMenuArray[i]).style.display = "none";
		}
	}
	
	if (submenu == "series") {
		var saveInfo = document.getElementById("seriesSav");
		loadSeriesFile();
		
		if (!seriesElements || seriesElements.length < 2) {
			saveInfo.innerHTML = "<button class=\"interact\" disabled=\"disabled\" title=\"There is no saved series to resume\">Resume series</button>";
		} else {
			var skillLevels = ["Casual", "Regular", "Fanatic", "Hardcore"];
			var gamePool = [["Klondike", "Yukon", "Raglan"],
				["Klondike", "Baker's Dozen", "Chelicera"],
				["FreeCell", "Rushdike", "Tarantula"],
				["KingCell", "Queensland", "Napoleon's Exile"],
				["Westcliff", "Courtyard", "Northwest Territory"],
				["Fourteen Out", "Black Widow", "Seahaven Towers"],
				["Klondike", "Yukon", "Relaxed Golf"],
				["Westcliff", "Relaxed Thieves", "Mystery Game"]];
			
			if (seriesGame < 1 || seriesGame > 3 || seriesLives <= 0) {
				saveInfo.innerHTML = "<button class=\"interact\" disabled=\"disabled\" title=\"There is no saved series to resume\">Resume series</button>";
			} else {
				var gameName;
				try {
					gameName = gamePool[seriesSeason-1][seriesGame-1];
				} catch(err) {
					console.warn("Game not found. Falling back to default value");
					gameName = "(Season "+seriesSeason+" Game "+seriesGame+")";
				}
			
				var saveData = "Skill Level: "+skillLevels[seriesDiff-1]+"\nGame: "+gameName+"\nLives: "+seriesLives+"\nScore: "+seriesScore;
				saveInfo.innerHTML = "<a href=\"series/\" class=\"interact\" title=\""+saveData+"\">Resume series</button>";
			}
		}
	}
}

function writeHeader(namee, toggleLink) {
	if (toggleLink != "klondike") {
		document.write("</tbody>");
	}
	document.write("<tr style=\"font-size: 125%\">");
	document.write("<td colspan=\"6\"><a href=\"javascript:toggleList('"+toggleLink+"')\">"+namee+"</a></td>");
	document.write("</tr>");
	document.write("<tbody id=\""+toggleLink+"\" style=\"display: none;\">");
}

function toggleList(namee) {
	findObj = document.getElementById(namee);
	
	if (findObj.style.display == "none") {
		findObj.style.display = "";
	} else {
		findObj.style.display = "none";
	}
}

function writeRow(namee, winRateT, decks, skill, redeals, playLink) {
	var skillMeter = skill * 15 - 10;
	var rightEdges = (skillMeter >= 125 ? 3 : 0);

	document.write("<tr>");
	document.write("<td>"+namee+"</td>");
	document.write("<td>"+winRateT+"</td>");
	document.write("<td>"+decks+"</td>");
	document.write("<td title=\""+skillBalance[skill-1]+"\"><div style=\"width: "+skillMeter+"px; height: 16px; background: white; border-radius: 3px "+rightEdges+"px "+rightEdges+"px 3px;\"></div></td>");
	document.write("<td>"+redeals+"</td>");
	if (playLink) {
		var linkParts = playLink.split("?");
		
		if (linkParts.length < 2) {
			document.write("<td style=\"font-size: 125%;\"><a class=\"interact\" href=\"games/"+linkParts[0]+".htm\">Play</a></td>");
			
			gameLibrary.push({game: linkParts[0], weight: Math.max((4 - parseInt(decks)) * 5,(5 - parseInt(decks)) * 2 + 1)});
		} else {
			document.write("<td style=\"font-size: 125%;\"><a class=\"interact\" href=\"games/"+linkParts[0]+".htm?"+linkParts[1]+"\">Play</a></td>");
		}
	}
	document.write("</tr>");
}

function replaceConfirmation() {
	if (!seriesElements || seriesElements.length < 2 || seriesGame < 1 || seriesGame > 3 || seriesLives <= 0) {
		return true;
	}
	
	return confirm("Warning! This will replace your existing saved series. Proceed anyway?");
}

function getRandomGame() {
	var totalWeight = 0;
	
	for (var g = 0; g < gameLibrary.length; g++) {
		totalWeight += gameLibrary[g].weight;
	}
	
	var getTicket = Math.floor(Math.random() * totalWeight);
	var ticketsLeft = getTicket;
	
	for (var d = 0; d < gameLibrary.length; d++) {
		if (ticketsLeft >= gameLibrary[d].weight) {
			ticketsLeft -= gameLibrary[d].weight;
		} else {
			self.location = "games/"+gameLibrary[d].game+".htm";
			break;
		}
	}
}
