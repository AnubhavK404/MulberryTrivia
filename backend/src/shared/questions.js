export const QUESTIONS = [
    // Internet Culture
    { id: '1', text: 'Which platform was originally known as "Twitchy"?', options: ['Justin.tv', 'Vimeo', 'Dailymotion', 'Vine'], correctIndex: 0, category: 'internet culture' },
    { id: '2', text: 'What was the first video ever uploaded to YouTube about?', options: ['A cat', 'A zoo', 'A wedding', 'A car'], correctIndex: 1, category: 'internet culture' },
    { id: '3', text: 'Which social media app popularized the "Stories" format?', options: ['Instagram', 'Facebook', 'Snapchat', 'Twitter'], correctIndex: 2, category: 'internet culture' },
    { id: '4', text: 'What does "TL;DR" stand for?', options: ['Too Long; Didn\'t Read', 'Total Loss; Don\'t Repeat', 'Time Lost; Do Read', 'Too Late; Don\'t Run'], correctIndex: 0, category: 'internet culture' },
    { id: '5', text: 'In which year was the first tweet sent?', options: ['2004', '2005', '2006', '2007'], correctIndex: 2, category: 'internet culture' },
    // Movies
    { id: '6', text: 'Who played Neo in The Matrix?', options: ['Brad Pitt', 'Keanu Reeves', 'Tom Cruise', 'Will Smith'], correctIndex: 1, category: 'movies' },
    { id: '7', text: 'Which movie won the first-ever Academy Award for Best Picture?', options: ['Wings', 'Sunrise', 'The Racket', 'Seventh Heaven'], correctIndex: 0, category: 'movies' },
    { id: '8', text: 'In "Inception", what is the main character\'s "totem"?', options: ['A coin', 'A die', 'A spinning top', 'A key'], correctIndex: 2, category: 'movies' },
    { id: '9', text: 'What is the highest-grossing film of all time (unadjusted for inflation)?', options: ['Avengers: Endgame', 'Titanic', 'Avatar', 'Star Wars: The Force Awakens'], correctIndex: 2, category: 'movies' },
    { id: '10', text: 'Which actor played Joker in "The Dark Knight"?', options: ['Joaquin Phoenix', 'Jack Nicholson', 'Heath Ledger', 'Jared Leto'], correctIndex: 2, category: 'movies' },
    // Gaming
    { id: '11', text: 'What is the best-selling video game of all time?', options: ['Minecraft', 'Tetris', 'GTA V', 'Wii Sports'], correctIndex: 0, category: 'gaming' },
    { id: '12', text: 'Who is the creator of Super Mario?', options: ['Hideo Kojima', 'Shigeru Miyamoto', 'Satoshi Tajiri', 'Tetsuya Nomura'], correctIndex: 1, category: 'gaming' },
    { id: '13', text: 'In which game do players land on an island and fight to be the last one standing?', options: ['PUBG', 'Fortnite', 'Apex Legends', 'All of the above'], correctIndex: 3, category: 'gaming' },
    { id: '14', text: 'Which console is known as the "PS2"?', options: ['PlayStation 2', 'Pro System 2', 'Pocket Station 2', 'Power Station 2'], correctIndex: 0, category: 'gaming' },
    { id: '15', text: 'What is the name of the protagonist in The Legend of Zelda?', options: ['Zelda', 'Link', 'Ganon', 'Epona'], correctIndex: 1, category: 'gaming' },
    // Geography
    { id: '16', text: 'Which is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correctIndex: 3, category: 'geography' },
    { id: '17', text: 'What is the capital of Japan?', options: ['Kyoto', 'Osaka', 'Tokyo', 'Nagoya'], correctIndex: 2, category: 'geography' },
    { id: '18', text: 'Which country has the most natural lakes?', options: ['USA', 'Canada', 'Russia', 'Brazil'], correctIndex: 1, category: 'geography' },
    { id: '19', text: 'What is the smallest country in the world?', options: ['Monaco', 'Malta', 'Vatican City', 'San Marino'], correctIndex: 2, category: 'geography' },
    { id: '20', text: 'Which river is the longest in the world?', options: ['Amazon', 'Nile', 'Yangtze', 'Mississippi'], correctIndex: 1, category: 'geography' },
    // Music
    { id: '21', text: 'Who is known as the "King of Pop"?', options: ['Prince', 'Elvis Presley', 'Michael Jackson', 'Justin Timberlake'], correctIndex: 2, category: 'music' },
    { id: '22', text: 'Which band released the album "Abbey Road"?', options: ['The Rolling Stones', 'The Beatles', 'Pink Floyd', 'Led Zeppelin'], correctIndex: 1, category: 'music' },
    { id: '23', text: 'What is the real name of the artist known as "Eminem"?', options: ['Marshall Mathers', 'Curtis Jackson', 'Shawn Carter', 'Andre Young'], correctIndex: 0, category: 'music' },
    { id: '24', text: 'Which instrument has 88 keys?', options: ['Guitar', 'Violin', 'Piano', 'Drums'], correctIndex: 2, category: 'music' },
    { id: '25', text: 'Who sang "Rolling in the Deep"?', options: ['Adele', 'Beyonce', 'Rihanna', 'Katy Perry'], correctIndex: 0, category: 'music' },
    // Science
    { id: '26', text: 'What is the chemical symbol for Gold?', options: ['Gd', 'Go', 'Ag', 'Au'], correctIndex: 3, category: 'science' },
    { id: '27', text: 'Which planet is known as the "Red Planet"?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], correctIndex: 1, category: 'science' },
    { id: '28', text: 'What is the hardest natural substance on Earth?', options: ['Gold', 'Iron', 'Diamond', 'Platinum'], correctIndex: 2, category: 'science' },
    { id: '29', text: 'Who developed the theory of relativity?', options: ['Isaac Newton', 'Nikola Tesla', 'Albert Einstein', 'Stephen Hawking'], correctIndex: 2, category: 'science' },
    { id: '30', text: 'How many bones are in the adult human body?', options: ['206', '208', '210', '212'], correctIndex: 0, category: 'science' },
    // Meme History
    { id: '31', text: 'Which dog breed is the face of the "Doge" meme?', options: ['Pug', 'Shiba Inu', 'Beagle', 'Corgi'], correctIndex: 1, category: 'meme history' },
    { id: '32', text: 'What year did "Rickrolling" become a major internet phenomenon?', options: ['2005', '2006', '2007', '2008'], correctIndex: 2, category: 'meme history' },
    { id: '33', text: 'The "Distracted Boyfriend" meme originated from what kind of photography?', options: ['Stock photo', 'Wedding photo', 'Street photo', 'Paparazzi'], correctIndex: 0, category: 'meme history' },
    { id: '34', text: 'What was the name of the gorilla who became a meme in 2016?', options: ['Koko', 'Harambe', 'Caesar', 'Kong'], correctIndex: 1, category: 'meme history' },
    { id: '35', text: 'What is the name of the "Hide the Pain" meme character?', options: ['Harold', 'George', 'Frank', 'Arthur'], correctIndex: 0, category: 'meme history' },
    // Sports
    { id: '36', text: 'Which country has won the most FIFA World Cups?', options: ['Germany', 'Italy', 'Brazil', 'Argentina'], correctIndex: 2, category: 'sports' },
    { id: '37', text: 'How many players are on a standard basketball team on the court?', options: ['4', '5', '6', '7'], correctIndex: 1, category: 'sports' },
    { id: '38', text: 'In which sport would you perform a "Slam Dunk"?', options: ['Tennis', 'Soccer', 'Basketball', 'Golf'], correctIndex: 2, category: 'sports' },
    { id: '39', text: 'Who is often called "The G.O.A.T." in basketball?', options: ['LeBron James', 'Kobe Bryant', 'Michael Jordan', 'Shaq'], correctIndex: 2, category: 'sports' },
    { id: '40', text: 'Which city hosted the first modern Olympic Games?', options: ['Paris', 'London', 'Athens', 'Rome'], correctIndex: 2, category: 'sports' },
    // More Internet Culture
    { id: '41', text: 'What does "WiFi" stand for?', options: ['Wireless Fidelity', 'Wireless Finish', 'Wide Field', 'It doesn\'t stand for anything'], correctIndex: 3, category: 'internet culture' },
    { id: '42', text: 'Which company owns Instagram?', options: ['Google', 'Meta', 'Microsoft', 'Amazon'], correctIndex: 1, category: 'internet culture' },
    { id: '43', text: 'What was the first browser to be widely used?', options: ['Netscape', 'Mosaic', 'Internet Explorer', 'Opera'], correctIndex: 1, category: 'internet culture' },
    { id: '44', text: 'What does "URL" stand for?', options: ['Uniform Resource Locator', 'Universal Resource Link', 'Unified Register List', 'User Response Log'], correctIndex: 0, category: 'internet culture' },
    { id: '45', text: 'Who is the co-founder of Microsoft alongside Bill Gates?', options: ['Steve Jobs', 'Paul Allen', 'Steve Wozniak', 'Larry Page'], correctIndex: 1, category: 'internet culture' },
    // More Movies
    { id: '46', text: 'Which movie features the line "I\'ll be back"?', options: ['Die Hard', 'The Terminator', 'Predator', 'Rambo'], correctIndex: 1, category: 'movies' },
    { id: '47', text: 'Who directed "Jurassic Park"?', options: ['James Cameron', 'Steven Spielberg', 'Christopher Nolan', 'George Lucas'], correctIndex: 1, category: 'movies' },
    { id: '48', text: 'What is the name of the kingdom in "Frozen"?', options: ['Arendelle', 'Genovia', 'Neverland', 'Oz'], correctIndex: 0, category: 'movies' },
    { id: '49', text: 'Which actor played "Iron Man" in the MCU?', options: ['Chris Evans', 'Chris Hemsworth', 'Robert Downey Jr.', 'Mark Ruffalo'], correctIndex: 2, category: 'movies' },
    { id: '50', text: 'What was the first feature-length animated movie?', options: ['Cinderella', 'Bambi', 'Snow White and the Seven Dwarfs', 'Pinocchio'], correctIndex: 2, category: 'movies' },
];
