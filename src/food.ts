// What is in the food. Values per 100 g from the USDA National Nutrient Database for Standard Reference, Release 28 (public domain).
// null means that USDA gives no value. It is never shown as zero. The web version embeds this same file.
export type Nut = [key: string, name: string, unit: 'g' | 'mg' | 'mcg' | '', dv: number, group: 'macro' | 'mineral' | 'vitamin'];
// dv: the FDA Daily Value for adults, 0 where there is none.
export const NUTS: Nut[] = [
  ['kcal', 'Calories', '', 2000, 'macro'], ['protein', 'Protein', 'g', 50, 'macro'], ['fat', 'Fat', 'g', 78, 'macro'], ['sat', 'Saturated fat', 'g', 20, 'macro'], ['carb', 'Carbs', 'g', 275, 'macro'], ['fiber', 'Fiber', 'g', 28, 'macro'], ['sugar', 'Sugars', 'g', 0, 'macro'], ['chol', 'Cholesterol', 'mg', 300, 'macro'],
  ['ca', 'Calcium', 'mg', 1300, 'mineral'], ['fe', 'Iron', 'mg', 18, 'mineral'], ['mg', 'Magnesium', 'mg', 420, 'mineral'], ['p', 'Phosphorus', 'mg', 1250, 'mineral'], ['k', 'Potassium', 'mg', 4700, 'mineral'], ['na', 'Sodium', 'mg', 2300, 'mineral'], ['zn', 'Zinc', 'mg', 11, 'mineral'], ['cu', 'Copper', 'mg', 0.9, 'mineral'], ['mn', 'Manganese', 'mg', 2.3, 'mineral'], ['se', 'Selenium', 'mcg', 55, 'mineral'],
  ['va', 'Vitamin A', 'mcg', 900, 'vitamin'], ['vc', 'Vitamin C', 'mg', 90, 'vitamin'], ['vd', 'Vitamin D', 'mcg', 20, 'vitamin'], ['ve', 'Vitamin E', 'mg', 15, 'vitamin'], ['vk', 'Vitamin K', 'mcg', 120, 'vitamin'], ['b1', 'Thiamin (B1)', 'mg', 1.2, 'vitamin'], ['b2', 'Riboflavin (B2)', 'mg', 1.3, 'vitamin'], ['b3', 'Niacin (B3)', 'mg', 16, 'vitamin'], ['b5', 'Pantothenic acid (B5)', 'mg', 5, 'vitamin'], ['b6', 'Vitamin B6', 'mg', 1.7, 'vitamin'], ['b9', 'Folate (B9)', 'mcg', 400, 'vitamin'], ['b12', 'Vitamin B12', 'mcg', 2.4, 'vitamin'], ['choline', 'Choline', 'mg', 550, 'vitamin']];
type Row = [ndb: string, usda: string, one: string, many: string, grams: number, per100: (number | null)[]];
export const FOODS: Record<string, Row> = {
  "Asparagus": ["11011", "Asparagus, raw", "spear", "spears", 16, [20,2.2,0.12,0.04,3.88,2.1,1.88,0,24,2.14,14,52,202,2,0.54,0.189,0.158,2.3,38,5.6,0,1.13,41.6,0.143,0.141,0.978,0.274,0.091,52,0,16]],
  "Avocado": ["09037", "Avocados, raw, all commercial varieties", "avocado", "avocados", 136, [160,2,14.66,2.126,8.53,6.7,0.66,0,12,0.55,29,52,485,7,0.64,0.19,0.142,0.4,7,10,0,2.07,21,0.067,0.13,1.738,1.389,0.257,81,0,14.2]],
  "Beef broth": ["06008", "Soup, beef broth or bouillon canned, ready-to-serve", "cup", "cups", 240, [7,1.14,0.22,0.11,0.04,0,0,0,6,0.17,2,13,54,372,0,0,0.01,0.7,0,0,0,0,0,0.002,0.021,0.78,0.02,0.01,2,0.07,2.9]],
  "Bell peppers": ["11821", "Peppers, sweet, red, raw", "medium pepper", "medium peppers", 119, [31,0.99,0.3,0.027,6.03,2.1,4.2,0,7,0.43,12,26,211,4,0.25,0.017,0.112,0.1,157,127.7,0,1.58,4.9,0.054,0.085,0.979,0.317,0.291,46,0,5.6]],
  "Black beans": ["16015", "Beans, black, mature seeds, cooked, boiled, without salt", "cup cooked", "cups cooked", 172, [132,8.86,0.54,0.139,23.71,8.7,0.32,0,27,2.1,70,140,355,1,1.12,0.209,0.444,1.2,0,0,0,0.87,3.3,0.244,0.059,0.505,0.242,0.069,149,0,32.6]],
  "Broccoli": ["11090", "Broccoli, raw", "cup", "cups", 91, [34,2.82,0.37,0.039,6.64,2.6,1.7,0,47,0.73,21,66,316,33,0.41,0.049,0.21,2.5,31,89.2,0,0.78,101.6,0.071,0.117,0.639,0.573,0.175,63,0,18.7]],
  "Brown rice": ["20037", "Rice, brown, long-grain, cooked", "cup cooked", "cups cooked", 202, [123,2.74,0.97,0.26,25.58,1.6,0.24,0,3,0.56,39,103,86,4,0.71,0.106,0.974,5.8,0,0,0,0.17,0.2,0.178,0.069,2.561,0.38,0.123,9,0,9.2]],
  "Cabbage": ["11109", "Cabbage, raw", "cup", "cups", 89, [25,1.28,0.1,0.034,5.8,2.5,3.2,0,40,0.47,12,26,170,18,0.18,0.019,0.16,0.3,5,36.6,0,0.15,76,0.061,0.04,0.234,0.212,0.124,43,0,10.7]],
  "Canned tomatoes": ["11531", "Tomatoes, red, ripe, canned, packed in tomato juice", "cup", "cups", 240, [16,0.79,0.25,0.034,3.47,1.9,2.55,0,33,0.57,10,17,191,115,0.12,0.052,0.068,0.7,20,12.6,0,0.59,2.6,0.575,0.055,0.712,0.117,0.111,8,0,6.4]],
  "Carrots": ["11124", "Carrots, raw", "medium carrot", "medium carrots", 61, [41,0.93,0.24,0.037,9.58,2.8,4.74,0,33,0.3,12,35,320,69,0.24,0.045,0.143,0.1,835,5.9,0,0.66,13.2,0.066,0.058,0.983,0.273,0.138,19,0,8.8]],
  "Cauliflower rice": ["11135", "Cauliflower, raw", "cup", "cups", 107, [25,1.92,0.28,0.13,4.97,2,1.91,0,22,0.42,15,44,299,30,0.27,0.039,0.155,0.6,0,48.2,0,0.08,15.5,0.05,0.06,0.507,0.667,0.184,57,0,44.3]],
  "Celery": ["11143", "Celery, raw", "stalk", "stalks", 40, [16,0.69,0.17,0.042,2.97,1.6,1.34,0,40,0.2,11,24,260,80,0.13,0.035,0.103,0.4,22,3.1,0,0.27,29.3,0.021,0.057,0.32,0.246,0.074,36,0,6.1]],
  "Chicken breast": ["05064", "Chicken, broilers or fryers, breast, meat only, cooked, roasted", "oz cooked", "oz cooked", 28.35, [165,31.02,3.57,1.01,0,0,0,85,15,1.04,29,228,256,74,1,0.049,0.017,27.6,6,0,0.1,0.27,0.3,0.07,0.114,13.712,0.965,0.6,4,0.34,85.3]],
  "Chicken thighs": ["05098", "Chicken, broilers or fryers, thigh, meat only, cooked, roasted", "oz cooked", "oz cooked", 28.35, [179,24.76,8.15,2.311,0,0,0,133,9,1.13,24,230,269,106,1.92,0.067,0.016,27.1,8,0,0.2,0.18,3.9,0.096,0.218,6.208,1.3,0.462,5,0.42,71.8]],
  "Chickpeas": ["16057", "Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt", "cup cooked", "cups cooked", 164, [164,8.86,2.59,0.269,27.42,7.6,4.8,0,49,2.89,48,168,291,7,1.53,0.352,1.03,3.7,1,1.3,0,0.35,4,0.116,0.063,0.526,0.286,0.139,172,0,42.8]],
  "Chuck roast": ["13812", "Beef, chuck, arm pot roast, separable lean and fat, trimmed to 1/8\" fat, choice, cooked, braised", "oz cooked", "oz cooked", 28.35, [309,30.2,19.93,7.902,0,0,0,121,16,2.61,20,182,241,49,6.87,0.116,0.01,27.8,0,0,0.3,0.54,1.9,0.057,0.193,4.215,0.595,0.29,9,2.46,115]],
  "Coconut milk": ["12118", "Nuts, coconut milk, canned (liquid expressed from grated meat and water)", "cup", "cups", 226, [197,2.02,21.33,18.915,2.81,null,null,0,18,3.3,46,96,220,13,0.56,0.223,0.768,null,0,1,0,null,null,0.022,0,0.637,0.153,0.028,14,0,8.5]],
  "Cod": ["15016", "Fish, cod, Atlantic, cooked, dry heat", "oz cooked", "oz cooked", 28.35, [105,22.83,0.86,0.168,0,0,0,55,14,0.49,42,138,244,78,0.58,0.036,0.02,37.6,14,1,1.2,0.81,0.1,0.088,0.079,2.513,0.18,0.283,8,1.05,83.7]],
  "Corn tortillas": ["18363", "Tortillas, ready-to-bake or -fry, corn", "tortilla", "tortillas", 26, [218,5.7,2.85,0.453,44.64,6.3,0.88,0,81,1.23,72,314,186,45,1.31,0.154,0.326,6.1,0,0,0,0.28,0,0.094,0.065,1.498,0.109,0.219,5,0,13.3]],
  "Cucumber": ["11205", "Cucumber, with peel, raw", "cup", "cups", 104, [15,0.65,0.11,0.037,3.63,0.5,1.67,0,16,0.28,13,24,147,2,0.2,0.041,0.079,0.3,5,2.8,0,0.03,16.4,0.027,0.033,0.098,0.259,0.04,7,0,6]],
  "Curry powder": ["02015", "Spices, curry powder", "tsp", "tsp", 2, [325,14.29,14.01,1.648,55.83,53.2,2.76,0,525,19.1,255,367,1170,52,4.7,1.2,8.3,40.3,1,0.7,0,25.24,99.8,0.176,0.2,3.26,1.07,0.105,56,0,64.2]],
  "Eggs": ["01129", "Egg, whole, cooked, hard-boiled", "large egg", "large eggs", 50, [155,12.58,10.61,3.267,1.12,0,1.12,373,50,1.19,10,172,126,124,1.05,0.013,0.026,30.8,149,0,2.2,1.03,0.3,0.066,0.513,0.064,1.398,0.121,44,1.11,293.8]],
  "Feta": ["01019", "Cheese, feta", "oz", "oz", 28.35, [264,14.21,21.28,14.946,4.09,0,4.09,89,493,0.65,19,337,62,917,2.88,0.032,0.028,15,125,0,0.4,0.18,1.8,0.154,0.844,0.991,0.967,0.424,32,1.69,15.4]],
  "Firm tofu": ["16126", "Tofu, firm, prepared with calcium sulfate and magnesium chloride (nigari)", "oz", "oz", 28.35, [78,9.04,4.17,0.793,2.85,0.9,0.6,0,201,1.61,37,121,148,12,0.83,0.213,0.625,9.9,0,0.2,0,0.01,2.4,0.06,0.063,0.101,0.11,0.071,19,0,28.1]],
  "Flank steak": ["13067", "Beef, flank, steak, separable lean and fat, trimmed to 0\" fat, choice, cooked, broiled", "oz cooked", "oz cooked", 28.35, [202,27.55,9.31,3.84,0,0,0,81,18,1.8,22,201,326,53,4.79,0.088,0.009,28.9,0,0,null,0.39,1.4,0.069,0.121,7.471,0.542,0.549,9,1.82,104.9]],
  "Garlic": ["11215", "Garlic, raw", "clove", "cloves", 3, [149,6.36,0.5,0.089,33.06,2.1,1,0,181,1.7,25,153,401,17,1.16,0.299,1.672,14.2,0,31.2,0,0.08,1.7,0.2,0.11,0.7,0.596,1.235,3,0,23.2]],
  "Green beans": ["11052", "Beans, snap, green, raw", "cup", "cups", 100, [31,1.83,0.22,0.05,6.97,2.7,3.26,0,37,1.03,25,38,211,6,0.24,0.069,0.216,0.6,35,12.2,0,0.41,43,0.082,0.104,0.734,0.225,0.141,33,0,15.3]],
  "Ground beef": ["23573", "Beef, ground, 80% lean meat / 20% fat, patty, cooked, broiled", "oz cooked", "oz cooked", 28.35, [270,25.75,17.78,6.764,0,0,0,88,24,2.48,20,194,304,75,6.25,0.08,0.011,21.5,3,0,0,0.12,1.6,0.047,0.176,5.098,0.658,0.366,10,2.73,80.8]],
  "Ground pork": ["10220", "Pork, fresh, ground, cooked", "oz cooked", "oz cooked", 28.35, [297,25.69,20.77,7.72,0,0,0,94,22,1.29,24,226,362,73,3.21,0.044,0.011,35.4,2,0.7,0.5,0.21,0,0.706,0.22,4.206,0.52,0.391,6,0.54,88.3]],
  "Ground turkey": ["05306", "Ground turkey, cooked", "oz cooked", "oz cooked", 28.35, [203,27.37,10.4,2.669,0,0,0,93,28,1.52,30,254,294,78,3.11,0.151,0.011,31.1,24,0,0.2,0.11,0,0.077,0.211,8.724,1.193,0.633,7,1.34,78.2]],
  "Kale": ["11233", "Kale, raw", "cup", "cups", 16, [49,4.28,0.93,0.091,8.75,3.6,2.26,0,150,1.47,47,92,491,38,0.56,1.499,0.659,0.9,500,120,0,1.54,704.8,0.11,0.13,1,0.091,0.271,141,0,0.8]],
  "Lemon": ["09152", "Lemon juice, raw", "tbsp juice", "tbsp juice", 15, [22,0.35,0.24,0.04,6.9,0.3,2.52,0,6,0.08,6,8,103,1,0.05,0.016,0.012,0.1,0,38.7,0,0.15,0,0.024,0.015,0.091,0.131,0.046,20,0,5.1]],
  "Lentils": ["16070", "Lentils, mature seeds, cooked, boiled, without salt", "cup cooked", "cups cooked", 198, [116,9.02,0.38,0.053,20.13,7.9,1.8,0,19,3.33,36,180,369,2,1.27,0.251,0.494,2.8,0,1.5,0,0.11,1.7,0.169,0.073,1.06,0.638,0.178,181,0,32.7]],
  "Lettuce": ["11251", "Lettuce, cos or romaine, raw", "cup", "cups", 47, [17,1.23,0.3,0.039,3.29,2.1,1.19,0,33,0.97,14,30,247,8,0.23,0.048,0.155,0.4,436,4,0,0.13,102.5,0.072,0.067,0.313,0.142,0.074,136,0,9.9]],
  "Lime": ["09160", "Lime juice, raw", "tbsp juice", "tbsp juice", 15, [25,0.42,0.07,0.008,8.42,0.4,1.69,0,14,0.09,8,14,117,2,0.08,0.027,0.018,0.1,2,30,0,0.22,0.6,0.025,0.015,0.142,0.123,0.038,10,0,5.1]],
  "Mayonnaise": ["04025", "Salad dressing, mayonnaise, regular", "tbsp", "tbsp", 13.8, [680,0.96,74.85,11.703,0.57,0,0.57,42,8,0.21,1,21,20,635,0.15,0.019,0.007,2.3,16,0,0.2,3.28,163,0.01,0.019,0,0.172,0.008,5,0.12,34.2]],
  "Mushrooms": ["11260", "Mushrooms, white, raw", "cup", "cups", 70, [22,3.09,0.34,0.05,3.26,1,1.98,0,3,0.5,9,86,318,5,0.52,0.318,0.047,9.3,0,2.1,0.2,0.01,0,0.081,0.402,3.607,1.497,0.104,17,0.04,17.3]],
  "Olive oil": ["04053", "Oil, olive, salad or cooking", "tbsp", "tbsp", 13.5, [884,0,100,13.808,0,0,0,0,1,0.56,0,0,1,2,0,0,0,0,0,0,0,14.35,60.2,0,0,0,0,0,0,0,0.3]],
  "Olives": ["09193", "Olives, ripe, canned (small-extra large)", "large olive", "large olives", 4.4, [115,0.84,10.68,1.415,6.26,3.2,0,0,88,3.3,4,3,8,735,0.22,0.251,0.02,0.9,20,0.9,0,1.65,1.4,0.003,0,0.037,0.015,0.009,0,0,10.3]],
  "Onion": ["11282", "Onions, raw", "medium onion", "medium onions", 110, [40,1.1,0.1,0.042,9.34,1.7,4.24,0,23,0.21,10,29,146,4,0.17,0.039,0.129,0.5,0,7.4,0,0.02,0.4,0.046,0.027,0.116,0.123,0.12,19,0,6.1]],
  "Pickles": ["11937", "Pickles, cucumber, dill or kosher dill", "spear", "spears", 35, [12,0.5,0.3,0.079,2.41,1,1.07,0,57,0.26,7,16,117,809,0.1,0.028,0.062,0,6,2.3,0,0.03,17.3,0.045,0.057,0.109,0.201,0.035,8,0,3.4]],
  "Pork chops": ["10042", "Pork, fresh, loin, center loin (chops), bone-in, separable lean only, cooked, broiled", "oz cooked", "oz cooked", 28.35, [180,26.76,7.29,2.156,0,0,0,84,23,0.8,26,228,356,56,2.22,0.081,0.009,45.7,0,0,0.7,0.1,0,0.624,0.243,8.485,0.672,0.701,0,0.54,76]],
  "Pork sausage": ["07064", "Pork sausage, link/patty, cooked, pan-fried", "oz cooked", "oz cooked", 28.35, [325,18.53,27.25,8.826,1.42,0,1.09,86,9,1.2,16,149,342,814,2.45,0.071,0.022,20.7,28,0,1.4,0.9,0,0.256,0.176,6.119,0.805,0.195,1,0.98,62.3]],
  "Pork tenderloin": ["10061", "Pork, fresh, loin, tenderloin, separable lean only, cooked, roasted", "oz cooked", "oz cooked", 28.35, [143,26.17,3.51,1.198,0,0,0,73,6,1.15,29,267,421,57,2.42,0.111,0.013,38.2,0,0,0.2,0.08,0,0.95,0.387,7.432,1.012,0.739,0,0.57,88.9]],
  "Potatoes": ["11352", "Potatoes, flesh and skin, raw", "medium potato", "medium potatoes", 213, [77,2.05,0.09,0.025,17.49,2.1,0.82,0,12,0.81,23,57,425,6,0.3,0.11,0.153,0.4,0,19.7,0,0.01,2,0.081,0.032,1.061,0.295,0.298,15,0,12.1]],
  "Radishes": ["11429", "Radishes, raw", "cup", "cups", 116, [16,0.68,0.1,0.032,3.4,1.6,1.86,0,25,0.34,10,20,233,39,0.28,0.05,0.069,0.6,0,14.8,0,0,1.3,0.012,0.039,0.254,0.165,0.071,25,0,6.5]],
  "Salad greens": ["11253", "Lettuce, green leaf, raw", "cup", "cups", 36, [15,1.36,0.15,0.02,2.87,1.3,0.78,0,36,0.86,13,29,194,28,0.18,0.029,0.25,0.6,370,9.2,0,0.22,126.3,0.07,0.08,0.375,0.134,0.09,38,0,13.6]],
  "Salmon": ["15237", "Fish, salmon, Atlantic, farmed, cooked, dry heat", "oz cooked", "oz cooked", 28.35, [206,22.1,12.35,2.397,0,0,0,63,15,0.34,30,252,384,61,0.43,0.049,0.016,41.4,69,3.7,13.1,1.14,0.1,0.34,0.135,8.045,1.475,0.647,34,2.8,90.5]],
  "Salsa": ["06164", "Sauce, salsa, ready-to-serve", "tbsp", "tbsp", 16, [29,1.52,0.17,0.021,6.64,1.9,4.01,0,30,0.42,15,33,275,711,0.18,0.066,0.112,0.9,23,1.9,0,1.28,4.3,0.033,0.032,1.091,0.199,0.172,4,0,12.8]],
  "Sesame oil": ["04058", "Oil, sesame, salad or cooking", "tsp", "tsp", 4.5, [884,0,100,14.2,0,0,0,0,0,0,0,0,0,0,0,0,null,0,0,0,0,1.4,13.6,0,0,0,0,0,0,0,0.2]],
  "Shrimp": ["15151", "Crustaceans, shrimp, mixed species, cooked, moist heat (may have been previously frozen)", "oz cooked", "oz cooked", 28.35, [119,22.78,1.7,0.521,1.52,0,0,211,91,0.32,37,306,170,111,1.63,0.258,0.049,49.5,90,0,0.1,2.2,0.4,0.032,0.024,2.678,0.519,0.242,24,1.66,135.4]], // sodium from 15271, shrimp with no salt added
  "Spaghetti squash": ["11493", "Squash, winter, spaghetti, cooked, boiled, drained, or baked, without salt", "cup cooked", "cups cooked", 155, [27,0.66,0.26,0.062,6.46,1.4,2.53,0,21,0.34,11,14,117,18,0.2,0.035,0.109,0.3,6,3.5,0,0.12,0.8,0.038,0.022,0.81,0.355,0.099,8,0,7.5]],
  "Spinach": ["11457", "Spinach, raw", "cup", "cups", 30, [23,2.86,0.39,0.063,3.63,2.2,0.42,0,99,2.71,79,49,558,79,0.53,0.13,0.897,1,469,28.1,0,2.03,482.9,0.078,0.189,0.724,0.065,0.195,194,0,19.3]],
  "Stew beef": ["23090", "Beef, chuck for stew, separable lean and fat, all grades, cooked, braised", "oz cooked", "oz cooked", 28.35, [191,32.41,6.82,2.8,0,0,0,99,16,2.96,23,228,319,67,8.32,0.12,0.017,34.6,2,0,0.1,0.11,1.6,0.075,0.25,4.117,0.71,0.511,8,2.73,102.6]],
  "Sweet potatoes": ["11508", "Sweet potato, cooked, baked in skin, flesh, without salt", "medium potato", "medium potatoes", 114, [90,2.01,0.15,0.052,20.71,3.3,6.48,0,38,0.69,27,54,475,36,0.32,0.161,0.497,0.2,961,19.6,0,0.71,2.3,0.107,0.106,1.487,0.884,0.286,6,0,13.1]],
  "Tamari": ["16124", "Soy sauce made from soy (tamari)", "tbsp", "tbsp", 18, [60,10.51,0.1,0.011,5.57,0.8,1.7,0,20,2.38,40,130,212,5586,0.43,0.135,0.499,0.8,0,0,0,0,0,0.059,0.152,3.951,0.376,0.2,18,0,38.4]],
  "Tomato sauce": ["11549", "Tomato products, canned, sauce", "cup", "cups", 245, [24,1.2,0.3,0.041,5.31,1.5,3.56,0,14,0.96,15,27,297,474,0.22,0.115,0.113,0.6,22,7,0,1.44,2.8,0.024,0.065,0.991,0.309,0.098,9,0,9.9]],
  "Tomatoes": ["11529", "Tomatoes, red, ripe, raw, year round average", "medium tomato", "medium tomatoes", 123, [18,0.88,0.2,0.028,3.89,1.2,2.63,0,10,0.27,11,24,237,5,0.17,0.059,0.114,0,42,13.7,0,0.54,7.9,0.037,0.019,0.594,0.089,0.08,15,0,6.7]],
  "White beans": ["16050", "Beans, white, mature seeds, cooked, boiled, without salt", "cup cooked", "cups cooked", 179, [139,9.73,0.35,0.091,25.09,6.3,0.34,0,90,3.7,63,113,561,6,1.38,0.287,0.636,1.3,0,0,0,0.94,3.5,0.118,0.046,0.14,0.229,0.093,81,0,35.1]],
  "Zucchini": ["11477", "Squash, summer, zucchini, includes skin, raw", "cup", "cups", 124, [17,1.21,0.32,0.084,3.11,1,2.5,0,16,0.37,18,38,261,8,0.32,0.053,0.177,0.2,10,17.9,0,0.12,4.3,0.045,0.094,0.451,0.204,0.163,24,0,9.5]],
  "Cheddar": ["01009", "Cheese, cheddar", "oz", "oz", 28.35, [404,22.87,33.31,18.867,3.09,0,0.48,99,710,0.14,27,455,76,653,3.64,0.03,0.027,28.5,330,0,0.6,0.71,2.4,0.029,0.428,0.059,0.41,0.066,27,1.1,16.5]],
  "Greek yogurt": ["01293", "Yogurt, Greek, plain, whole milk", "cup", "cups", 245, [97,9,5,2.395,3.98,0,4,13,100,0,11,135,141,35,0.52,0.017,0.009,9.7,2,0,0,0.01,0,0.023,0.278,0.208,0.331,0.063,5,0.75,15.1]],
  "Almonds": ["12061", "Nuts, almonds", "oz", "oz", 28.35, [579,21.15,49.93,3.802,21.55,12.5,4.35,0,269,3.71,270,481,733,1,3.12,1.031,2.179,4.1,0,0,0,25.63,0,0.205,1.138,3.618,0.471,0.137,44,0,52.1]],
  "Pumpkin seeds": ["12016", "Seeds, pumpkin and squash seed kernels, roasted, without salt", "oz", "oz", 28.35, [574,29.84,49.05,8.544,14.71,6.5,1.29,0,52,8.07,550,1174,788,18,7.64,1.275,4.49,9.4,0,1.8,0,0.56,4.5,0.07,0.15,4.43,0.57,0.1,57,0,63]],
  "Raspberries": ["09302", "Raspberries, raw", "cup", "cups", 123, [52,1.2,0.65,0.019,11.94,6.5,4.42,0,25,0.69,22,29,151,1,0.42,0.09,0.67,0.2,2,26.2,0,0.87,7.8,0.032,0.038,0.598,0.329,0.055,21,0,12.3]],
  "Blueberries": ["09050", "Blueberries, raw", "cup", "cups", 148, [57,0.74,0.33,0.028,14.49,2.4,9.96,0,6,0.28,6,12,77,1,0.16,0.057,0.336,0.1,3,9.7,0,0.57,19.3,0.037,0.041,0.418,0.124,0.052,6,0,6]],
  "Butter": ["01001", "Butter, salted", "tbsp", "tbsp", 14.2, [717,0.85,81.11,51.368,0.06,0,0.06,215,24,0.02,2,24,24,643,0.09,0,0,1,684,0,0,2.32,7,0.005,0.034,0.042,0.11,0.003,3,0.17,18.8]],
  "Heavy cream": ["01053", "Cream, fluid, heavy whipping", "tbsp", "tbsp", 15, [340,2.84,36.08,23.032,2.74,0,2.92,113,66,0.1,7,58,95,27,0.24,0.011,0.006,3,411,0.6,1.6,0.92,3.2,0.02,0.188,0.064,0.495,0.035,4,0.16,16.8]],
  "Cream cheese": ["01017", "Cheese, cream", "oz", "oz", 28.35, [350,6.15,34.44,20.213,5.52,0,3.76,101,97,0.11,9,107,132,314,0.5,0.018,0.011,8.6,308,0,0,0.86,2.1,0.023,0.23,0.091,0.517,0.056,9,0.22,27.2]],
  "Mozzarella": ["01028", "Cheese, mozzarella, part skim milk", "oz", "oz", 28.35, [254,24.26,15.92,10.114,2.77,0,1.13,64,782,0.22,23,463,84,619,2.76,0.025,0.01,14.4,127,0,0.3,0.14,1.6,0.018,0.303,0.105,0.079,0.07,9,0.82,15.4]],
  "Parmesan": ["01032", "Cheese, parmesan, grated", "tbsp", "tbsp", 5, [420,28.42,27.84,15.371,13.91,0,0.07,86,853,0.49,34,627,180,1804,4.2,0.04,0.071,34.4,262,0,0.5,0.53,1.7,0.026,0.358,0.08,0.45,0.081,6,1.4,14.1]],
  "Sour cream": ["01056", "Cream, sour, cultured", "tbsp", "tbsp", 12, [198,2.44,19.35,10.14,4.63,0,3.41,59,101,0.07,10,76,125,31,0.33,0.018,0.015,3.7,124,0.9,0,0.38,1.5,0.02,0.168,0.093,0.472,0.041,6,0.21,19.2]],
  "Swiss": ["01040", "Cheese, swiss", "oz", "oz", 28.35, [393,26.96,30.99,18.227,1.44,0,0,93,890,0.13,33,574,72,187,4.37,0.047,0.026,30,288,0,0,0.6,1.4,0.011,0.302,0.064,0.353,0.071,10,3.06,15.5]],
  "Ricotta": ["01037", "Cheese, ricotta, part skim milk", "cup", "cups", 246, [138,11.39,7.91,4.927,5.14,0,0.31,31,272,0.44,15,183,125,99,1.34,0.034,0.01,16.7,107,0,0.1,0.07,0.7,0.021,0.185,0.078,0.242,0.02,13,0.29,16.3]],
  "Cottage cheese": ["01015", "Cheese, cottage, lowfat, 2% milkfat", "cup", "cups", 226, [81,10.45,2.27,1.235,4.76,0,4,12,111,0.13,9,150,125,308,0.51,0.033,0.015,11.9,68,0,0,0.08,0,0.02,0.251,0.103,0.524,0.057,8,0.47,16.3]],
  "Milk": ["01077", "Milk, whole, 3.25% milkfat, with added vitamin D", "cup", "cups", 244, [61,3.15,3.25,1.865,4.8,0,5.05,10,113,0.03,10,84,132,43,0.37,0.025,0.004,3.7,46,0,1.3,0.07,0.3,0.046,0.169,0.089,0.373,0.036,5,0.45,14.3]],
  "Bacon": ["10862", "Pork, cured, bacon, pre-sliced, cooked, pan-fried", "slice", "slices", 8, [468,33.92,35.09,11.964,1.7,0,0,99,11,0.95,31,388,499,1684,3.06,0.105,0.022,50.7,11,0,0.4,0.42,0,0.56,0.232,10.457,1.1,0.535,0,1.09,89.5]],
  "Ham": ["10134", "Pork, cured, ham, boneless, extra lean (approximately 5% fat), roasted", "oz", "oz", 28.35, [145,20.93,5.53,1.81,1.5,0,0,53,8,1.48,14,196,287,1203,2.88,0.079,0.054,19.5,0,0,0.8,0.25,0,0.754,0.202,4.023,0.403,0.4,3,0.65,85.1]],
  "Smoked sausage": ["07968", "Kielbasa, fully cooked, grilled", "oz", "oz", 28.35, [337,12.45,29.68,9.894,5.03,0,2.39,73,42,0.99,16,204,306,1062,1.53,0.056,0.057,19.8,9,14.7,0.9,0.38,0,0.15,0.212,3.727,0.643,0.097,0,0.72,41.8]],
  "Pepperoni": ["07057", "Pepperoni, beef and pork, sliced", "oz", "oz", 28.35, [504,19.25,46.28,17.708,1.18,0,0,97,19,1.33,18,158,274,1582,2.44,0.091,1.074,29,0,0,1.3,1.03,5.8,0.271,0.257,4.987,0.93,0.362,5,1.3,51.2]],
  "Chicken wings": ["05103", "Chicken, broilers or fryers, wing, meat and skin, cooked, roasted", "oz cooked", "oz cooked", 28.35, [254,23.79,16.87,4.976,0,0,0,141,18,0.84,19,147,212,98,1.64,0.041,0.011,25.5,12,0,0.2,0.69,0.3,0.065,0.153,6.32,0.86,0.558,9,0.35,111.3]],
  "Pork shoulder": ["10087", "Pork, fresh, shoulder, blade, boston (roasts), separable lean only, cooked, roasted", "oz cooked", "oz cooked", 28.35, [232,24.21,14.3,5.19,0,0,0,85,27,1.56,26,235,427,88,4.23,0.121,0.015,36.1,3,1,1,0.24,0,1.116,0.4,4.96,1.077,0.437,8,1.16,83.2]],
  "Sirloin steak": ["13455", "Beef, top sirloin, steak, separable lean only, trimmed to 0\" fat, choice, cooked, broiled", "oz cooked", "oz cooked", 28.35, [188,30.29,6.55,2.495,0,0,0,83,17,2.07,26,237,380,63,5.75,0.097,0.011,35.1,0,0,null,0.4,1.4,0.08,0.155,8.937,0.595,0.63,10,1.89,115.4]],
  "Canned tuna": ["15121", "Fish, tuna, light, canned in water, drained solids", "oz drained", "oz drained", 28.35, [86,19.44,0.96,0.211,0,0,0,36,17,1.63,23,139,179,247,0.69,0.05,0.019,70.6,17,0,1.2,0.33,0.2,0.03,0.084,10.136,0.148,0.319,4,2.55,29.3]],
  "Tilapia": ["15262", "Fish, tilapia, cooked, dry heat", "oz cooked", "oz cooked", 28.35, [128,26.15,2.65,0.94,0,0,0,57,14,0.69,34,204,380,56,0.41,0.075,0.037,54.4,0,0,3.7,0.79,0.9,0.093,0.073,4.745,0.664,0.123,6,1.86,51.3]],
  "Ground lamb": ["17225", "Lamb, ground, cooked, broiled", "oz cooked", "oz cooked", 28.35, [283,24.75,19.65,8.12,0,0,0,97,22,1.79,24,201,339,81,4.67,0.128,0.024,27.7,0,0,0.1,0.14,5.3,0.1,0.25,6.7,0.66,0.14,19,2.61,93.4]],
  "Sauerkraut": ["11439", "Sauerkraut, canned, solids and liquids", "cup", "cups", 142, [19,0.91,0.14,0.034,4.28,2.9,1.78,0,30,1.47,13,20,170,661,0.19,0.096,0.151,0.6,1,14.7,0,0.14,13,0.021,0.022,0.143,0.093,0.13,24,0,10.4]],
  "Green chiles": ["11980", "Peppers, chili, green, canned", "tbsp", "tbsp", 15, [21,0.72,0.27,0.028,4.6,1.7,null,0,36,1.33,4,11,113,397,0.09,null,null,0.3,6,34.2,0,null,null,0.01,0.03,0.627,0.084,0.12,54,0,null]],
  "Sun-dried tomatoes": ["11956", "Tomatoes, sun-dried, packed in oil, drained", "tbsp", "tbsp", 7, [213,5.06,14.08,1.893,23.33,5.8,null,0,47,2.68,81,139,1565,266,0.78,0.473,0.466,3,64,101.8,0,null,null,0.193,0.383,3.63,0.479,0.319,23,0,null]],
  "Snap peas": ["11300", "Peas, edible-podded, raw", "cup", "cups", 63, [42,2.8,0.2,0.039,7.55,2.6,4,0,43,2.08,24,53,200,4,0.27,0.079,0.244,0.7,54,60,0,0.39,25,0.15,0.08,0.6,0.75,0.16,42,0,17.4]],
  "Corn": ["11178", "Corn, sweet, yellow, frozen, kernels cut off cob, unprepared", "cup", "cups", 136, [88,3.02,0.78,0.119,20.71,2.1,2.5,0,4,0.42,18,70,213,3,0.38,0.036,0.123,0.7,10,6.4,0,0.08,0.3,0.083,0.068,1.739,0.361,0.168,36,0,24]],
  "Peas": ["11312", "Peas, green, frozen, unprepared", "cup", "cups", 134, [77,5.22,0.4,0.066,13.62,4.5,5,0,22,1.53,26,82,153,108,0.82,0.124,0.336,1.9,103,18,0,0.02,27.9,0.259,0.1,1.723,0.547,0.083,53,0,27]],
  "Brussels sprouts": ["11098", "Brussels sprouts, raw", "cup", "cups", 88, [43,3.38,0.3,0.062,8.95,3.8,2.2,0,42,1.4,23,69,389,25,0.42,0.07,0.337,1.6,38,85,0,0.88,177,0.139,0.09,0.745,0.309,0.219,61,0,19.1]],
  "Eggplant": ["11209", "Eggplant, raw", "cup", "cups", 82, [25,0.98,0.18,0.034,5.88,3,3.53,0,9,0.23,14,24,229,2,0.16,0.081,0.232,0.3,1,2.2,0,0.3,3.5,0.039,0.037,0.649,0.281,0.084,22,0,6.9]],
  "Butternut squash": ["11485", "Squash, winter, butternut, raw", "cup", "cups", 140, [45,1,0.1,0.021,11.69,2,2.2,0,48,0.7,34,33,352,4,0.15,0.072,0.202,0.5,532,21,0,1.44,1.1,0.1,0.02,1.2,0.4,0.154,27,0,null]],
  "Cauliflower": ["11135", "Cauliflower, raw", "cup", "cups", 107, [25,1.92,0.28,0.13,4.97,2,1.91,0,22,0.42,15,44,299,30,0.27,0.039,0.155,0.6,0,48.2,0,0.08,15.5,0.05,0.06,0.507,0.667,0.184,57,0,44.3]],
  "Edamame": ["11212", "Edamame, frozen, prepared", "cup", "cups", 155, [121,11.91,5.2,0.62,8.91,5.2,2.18,0,63,2.27,64,169,436,6,1.37,0.345,1.024,0.8,15,6.1,0,0.68,26.7,0.2,0.155,0.915,0.395,0.1,311,0,56.3]],
  "Beets": ["11080", "Beets, raw", "cup", "cups", 136, [43,1.61,0.17,0.027,9.56,2.8,6.76,0,16,0.8,23,40,325,78,0.35,0.075,0.329,0.7,2,4.9,0,0.04,0.2,0.031,0.04,0.334,0.155,0.067,109,0,6]],
  "Collards": ["11161", "Collards, raw", "cup", "cups", 36, [32,3.02,0.61,0.055,5.42,4,0.46,0,232,0.47,27,25,213,17,0.21,0.046,0.658,1.3,251,35.3,0,2.26,437.1,0.054,0.13,0.742,0.267,0.165,129,0,23.2]],
  "Leeks": ["11246", "Leeks, (bulb and lower leaf-portion), raw", "leek", "leeks", 89, [61,1.5,0.3,0.04,14.15,1.8,3.9,0,59,2.1,28,35,180,20,0.12,0.12,0.481,1,83,12,0,0.92,47,0.06,0.03,0.4,0.14,0.233,64,0,9.5]],
  "Green onions": ["11291", "Onions, spring or scallions (includes tops and bulb), raw", "stalk", "stalks", 15, [32,1.83,0.19,0.032,7.34,2.6,2.33,0,72,1.48,20,37,276,16,0.39,0.083,0.16,0.6,50,18.8,0,0.55,207,0.055,0.08,0.525,0.075,0.061,64,0,5.7]],
  "Artichokes": ["11010", "Artichokes, (globe or french), frozen, cooked, boiled, drained, without salt", "cup", "cups", 168, [45,3.11,0.5,0.119,9.18,4.6,0.84,0,21,0.56,31,61,264,53,0.36,0.061,0.273,0.2,1,5,0,0.16,12.6,0.062,0.158,0.915,0.2,0.087,119,0,29.2]],
  "Pesto": ["06626", "Sauce, pesto, ready-to-serve, refrigerated", "tbsp", "tbsp", 16, [418,9.83,37.6,7.07,10.09,1.8,6.33,null,306,0.57,47,273,560,603,1.33,0.08,0.586,null,77,0,null,7.27,151.1,0.17,0.717,0.523,1.7,0.133,null,null,null]],
  "Hot sauce": ["06168", "Sauce, ready-to-serve, pepper or hot", "tsp", "tsp", 4.7, [11,0.51,0.37,0.052,1.75,0.3,1.26,0,8,0.48,5,11,144,2643,0.11,0.028,0.049,0,8,74.8,null,0.12,2.4,0.036,0.082,0.254,0.11,0.157,6,0,null]],
  "Mustard": ["02046", "Mustard, prepared, yellow", "tsp", "tsp", 5, [60,3.74,3.34,0.214,5.83,4,0.92,0,63,1.61,48,108,152,1104,0.64,0.074,0.422,33.5,5,0.3,0,0.36,1.4,0.177,0.07,0.565,0.254,0.07,7,0,22.4]],
  "Peanut butter": ["16398", "Peanut butter, smooth style, without salt", "tbsp", "tbsp", 16, [598,22.21,51.36,10.325,22.31,5,10.49,0,49,1.74,168,335,558,17,2.51,0.422,1.665,4.1,0,0,0,9.1,0.3,0.15,0.192,13.112,1.137,0.441,87,0,63]],
  "Cashews": ["12085", "Nuts, cashew nuts, dry roasted, without salt added", "oz", "oz", 28.35, [574,15.31,46.35,9.157,32.69,3,5.01,0,45,6,260,490,565,16,5.6,2.22,0.826,11.7,0,0,0,0.92,34.7,0.2,0.2,1.4,1.217,0.256,69,0,61]],
  "Walnuts": ["12155", "Nuts, walnuts, english", "oz", "oz", 28.35, [654,15.23,65.21,6.126,13.71,6.7,2.61,0,98,2.91,158,346,441,2,3.09,1.586,3.414,4.9,1,1.3,0,0.7,2.7,0.341,0.15,1.125,0.57,0.537,98,0,39.2]],
  "Pecans": ["12142", "Nuts, pecans", "oz", "oz", 28.35, [691,9.17,71.97,6.18,13.86,9.6,3.97,0,70,2.53,121,277,410,0,4.53,1.2,4.5,3.8,3,1.1,0,1.4,3.5,0.66,0.13,1.167,0.863,0.21,22,0,40.5]],
  "Sesame seeds": ["12023", "Seeds, sesame seeds, whole, dried", "tbsp", "tbsp", 9, [573,17.73,49.67,6.957,23.45,11.8,0.3,0,975,14.55,351,629,468,11,7.75,4.082,2.46,34.4,0,0,0,0.25,0,0.791,0.247,4.515,0.05,0.79,97,0,25.6]],
  "Tahini": ["12166", "Seeds, sesame butter, tahini, from roasted and toasted kernels (most common type)", "tbsp", "tbsp", 15, [595,17,53.76,7.529,21.19,9.3,0.49,0,426,8.95,95,732,414,115,4.62,1.61,1.456,34.4,3,0,0,0.25,0,1.22,0.473,5.45,0.693,0.149,98,0,25.8]],
  "Capers": ["02054", "Capers, canned", "tbsp", "tbsp", 8.6, [23,2.36,0.86,0.233,4.89,3.2,0.41,0,40,1.67,33,10,40,2348,0.32,0.374,0.078,1.2,7,4.3,0,0.88,24.6,0.018,0.139,0.652,0.027,0.023,23,0,6.5]],
  "Chicken broth": ["06183", "Soup, chicken broth, less/reduced sodium, ready to serve", "cup", "cups", 240, [7,1.36,0,0,0.38,0,0.22,0,8,0.26,1,18,85,231,0.08,0.035,0.062,0,0,0.4,0,0.01,0,0.002,0.014,0.686,0.012,0.006,3,0.06,3.1]],
  "Tomato paste": ["11546", "Tomato products, canned, paste, without salt added", "tbsp", "tbsp", 16, [82,4.32,0.47,0.1,18.91,4.1,12.18,0,36,2.98,42,83,1014,59,0.63,0.365,0.302,5.3,76,21.9,0,4.3,11.4,0.06,0.153,3.076,0.142,0.216,12,0,38.5]],
  "Honey": ["19296", "Honey", "tsp", "tsp", 7, [304,0.3,0,0,82.4,0.2,82.12,0,6,0.42,2,4,52,4,0.22,0.036,0.08,0.8,0,0.5,0,0,0,0,0.038,0.121,0.068,0.024,2,0,2.2]],
  "Barbecue sauce": ["06150", "Sauce, barbecue", "tbsp", "tbsp", 17, [172,0.82,0.63,0.045,40.77,0.9,33.24,0,33,0.64,13,20,232,1027,0.17,0.072,0.126,1.3,11,0.6,0,0.8,1.8,0.023,0.056,0.597,0.164,0.075,2,0,7.1]],
  "Breadcrumbs": ["18079", "Bread crumbs, dry, grated, plain", "tbsp", "tbsp", 6.75, [395,13.35,5.3,1.203,71.98,4.5,6.2,0,183,4.83,43,165,196,732,1.45,0.255,0.919,25.2,0,0,0,0.08,6.6,0.967,0.403,6.634,0.552,0.121,164,0.35,14.6]],
  "Whole-wheat bread": ["18075", "Bread, whole-wheat, commercially prepared", "slice", "slices", 32, [252,12.45,3.5,0.722,42.71,6,4.34,0,161,2.47,75,212,254,455,1.77,0.227,2.174,25.7,0,0,0,2.66,7.8,0.394,0.167,4.438,0.646,0.215,42,0,27.2]],
  "Whole-wheat buns": ["28313", "Rolls, hamburger or hot dog, whole wheat", "bun", "buns", 56, [269,12.38,4.38,0.921,44.93,6.1,5.92,0,198,2.42,81,217,242,427,1.71,0.239,2.31,32.9,33,1.3,0,0.41,4.5,0.442,0.187,4.52,0.843,0.194,42,0.19,14.1]],
  "Whole-wheat tortillas": ["28295", "Tortillas, ready-to-bake or -fry, whole wheat", "tortilla", "tortillas", 41, [310,9.76,9.76,4.878,45.89,9.8,2.44,0,244,2.63,85,346,262,512,1.92,0.266,null,37,0,0,0,0.9,4.5,0.823,0.289,4.858,null,0.312,138,0,20]],
  "Whole-wheat pasta": ["20125", "Pasta, whole-wheat, cooked", "cup cooked", "cups cooked", 117, [149,5.99,1.71,0.243,30.07,3.9,0.75,0,13,1.72,54,127,96,4,1.34,0.225,1.321,36.3,0,0,0,0.23,0.6,0.156,0.099,3.126,0.268,0.093,21,0,6.5]],
  "Egg noodles": ["20110", "Noodles, egg, enriched, cooked", "cup cooked", "cups cooked", 160, [138,4.54,2.07,0.419,25.16,1.2,0.4,29,12,1.47,21,76,38,5,0.65,0.098,0.315,23.9,6,0,0.1,0.17,0,0.289,0.136,2.077,0.263,0.046,138,0.09,25.7]],
  "Quinoa": ["20137", "Quinoa, cooked", "cup cooked", "cups cooked", 185, [120,4.4,1.92,0.231,21.3,2.8,0.87,0,17,1.49,64,152,172,7,1.09,0.192,0.631,2.8,0,0,0,0.63,0,0.107,0.11,0.412,null,0.123,42,0,23]],
  "White rice": ["20045", "Rice, white, long-grain, regular, enriched, cooked", "cup cooked", "cups cooked", 158, [130,2.69,0.28,0.077,28.17,0.4,0.05,0,10,1.2,12,43,35,1,0.49,0.069,0.472,7.5,0,0,0,0.04,0,0.163,0.013,1.476,0.39,0.093,97,0,2.1]],
  "Kidney beans": ["16033", "Beans, kidney, red, mature seeds, cooked, boiled, without salt", "cup cooked", "cups cooked", 177, [127,8.67,0.5,0.072,22.8,7.4,0.32,0,28,2.94,45,142,403,2,1.07,0.242,0.477,1.2,0,1.2,0,0.03,8.4,0.16,0.058,0.578,0.22,0.12,130,0,30.5]],
  "Oats": ["08120", "Cereals, oats, regular and quick, not fortified, dry", "cup dry", "cups dry", 81, [379,13.15,6.52,1.11,67.7,10.1,0.99,0,52,4.25,138,410,362,6,3.64,0.391,3.63,28.9,0,0,0,0.42,2,0.46,0.155,1.125,1.12,0.1,32,0,40.4]],
  "Apples": ["09003", "Apples, raw, with skin", "medium apple", "medium apples", 182, [52,0.26,0.17,0.028,13.81,2.4,10.39,0,6,0.12,5,11,107,1,0.04,0.027,0.035,0,3,4.6,0,0.18,2.2,0.017,0.026,0.091,0.061,0.041,3,0,3.4]],
  "Bananas": ["09040", "Bananas, raw", "medium banana", "medium bananas", 118, [89,1.09,0.33,0.112,22.84,2.6,12.23,0,5,0.26,27,22,358,1,0.15,0.078,0.27,1,3,8.7,0,0.1,0.5,0.031,0.073,0.665,0.334,0.367,20,0,9.8]],
  "Oranges": ["09200", "Oranges, raw, all commercial varieties", "orange", "oranges", 131, [47,0.94,0.12,0.015,11.75,2.4,9.35,0,40,0.1,10,14,181,0,0.07,0.045,0.025,0.5,11,53.2,0,0.18,0,0.087,0.04,0.282,0.25,0.06,30,0,8.4]],
  "Strawberries": ["09316", "Strawberries, raw", "cup", "cups", 152, [32,0.67,0.3,0.015,7.68,2,4.89,0,16,0.41,13,24,153,1,0.14,0.048,0.386,0.4,1,58.8,0,0.29,2.2,0.024,0.022,0.386,0.125,0.047,24,0,5.7]],
  "Canola oil": ["04582", "Oil, canola", "tbsp", "tbsp", 14, [884,0,100,7.365,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,17.46,71.3,0,0,0,0,0,0,0,0.2]],
  "Vegetable broth": ["06700", "Soup, vegetable broth, ready to serve", "cup", "cups", 240, [5,0.24,0.07,0.028,0.93,0,0.55,0,3,0.06,1,3,19,296,0.03,0.009,0.006,0,12,0.4,0,0,0.7,0.023,0.022,0.11,0.06,0.007,0,0,0.3]],
};
// What the app needs to know about each food: aisle | allergens | food group | grams in one cup as a vegetable (leafy ones count half) | how it is bought
// raw:.75 means sold raw, and 1 lb raw gives 0.75 lb cooked. u:grams:one:many is a pack. Allergens use the letters in ALLERGY.
export const META: Record<string, string[]> = Object.fromEntries(`Asparagus|P|||134|lb
Avocado|P|||150|n
Beef broth|C||beef|0|u:240:cup:cups
Bell peppers|P|||149|n
Black beans|C||beans|0|u:260:15 oz can:15 oz cans
Broccoli|P|||91|lb
Brown rice|B|||0|u:600:cup dry:cups dry
Cabbage|P|||89|u:900:head:heads
Canned tomatoes|C|||240|u:411:14.5 oz can:14.5 oz cans
Carrots|P|||128|lb
Cauliflower rice|F|||107|u:340:12 oz bag:12 oz bags
Celery|P|||101|n
Chicken breast|M||poultry|0|raw:.75
Chicken thighs|M||poultry|0|raw:.7
Chickpeas|C||beans|0|u:250:15 oz can:15 oz cans
Chuck roast|M||beef|0|raw:.65
Coconut milk|C|||0|u:400:13.5 oz can:13.5 oz cans
Cod|M|f|fish|0|raw:.8
Corn tortillas|B|||0|n
Cucumber|P|||104|u:300:cucumber:cucumbers
Curry powder|C|||0|t
Eggs|D|e|eggs|0|n
Feta|D|d|dairy|0|oz
Firm tofu|P|y|tofu|0|u:397:14 oz block:14 oz blocks
Flank steak|M||beef|0|raw:.75
Garlic|P|||0|u:30:head:heads
Green beans|P|||100|lb
Ground beef|M||beef|0|raw:.72
Ground pork|M||pork|0|raw:.72
Ground turkey|M||poultry|0|raw:.75
Kale|P|||32|u:200:bunch:bunches
Lemon|P|||0|u:45:lemon:lemons
Lentils|C||beans|0|u:500:cup dry:cups dry
Lettuce|P|||94|u:320:head:heads
Lime|P|||0|u:30:lime:limes
Mayonnaise|C|e||0|t
Mushrooms|P|||70|u:227:8 oz pack:8 oz packs
Olive oil|C|||0|t
Olives|C|||0|n
Onion|P|||110|n
Pickles|C|||0|n
Pork chops|M||pork|0|raw:.75
Pork sausage|M||pork|0|raw:.7
Pork tenderloin|M||pork|0|raw:.75
Potatoes|P|||0|lb
Radishes|P|||116|lb
Salad greens|P|||72|u:142:5 oz bag:5 oz bags
Salmon|M|f|fish|0|raw:.8
Salsa|C|||0|t
Sesame oil|C|t||0|t
Shrimp|M|s|shell|0|raw:.8
Spaghetti squash|P|||155|u:700:squash:squash
Spinach|P|||60|u:142:5 oz bag:5 oz bags
Stew beef|M||beef|0|raw:.65
Sweet potatoes|P|||200|lb
Tamari|C|y||0|t
Tomato sauce|C|||245|u:227:8 oz can:8 oz cans
Tomatoes|P|||180|n
White beans|C||beans|0|u:260:15 oz can:15 oz cans
Zucchini|P|||124|lb
Cheddar|D|d|dairy|0|oz
Greek yogurt|D|d|dairy|0|u:245:cup:cups
Almonds|C|n||0|oz
Pumpkin seeds|C|||0|oz
Raspberries|P|||0|u:170:6 oz pack:6 oz packs
Blueberries|P|||0|u:170:6 oz pack:6 oz packs
Butter|D|d|dairy|0|t
Heavy cream|D|d|dairy|0|t
Cream cheese|D|d|dairy|0|oz
Mozzarella|D|d|dairy|0|oz
Parmesan|D|d|dairy|0|t
Sour cream|D|d|dairy|0|t
Swiss|D|d|dairy|0|oz
Ricotta|D|d|dairy|0|u:246:cup:cups
Cottage cheese|D|d|dairy|0|u:226:cup:cups
Milk|D|d|dairy|0|u:244:cup:cups
Bacon|M||pork|0|n
Ham|M||pork|0|oz
Smoked sausage|M||pork|0|oz
Pepperoni|M||pork|0|oz
Chicken wings|M||poultry|0|raw:.4
Pork shoulder|M||pork|0|raw:.6
Sirloin steak|M||beef|0|raw:.75
Canned tuna|C|f|fish|0|u:142:5 oz can:5 oz cans
Tilapia|M|f|fish|0|raw:.8
Ground lamb|M||lamb|0|raw:.72
Sauerkraut|C|||142|u:400:14 oz jar:14 oz jars
Green chiles|C|||0|u:113:4 oz can:4 oz cans
Sun-dried tomatoes|C|||0|t
Snap peas|P|||63|lb
Corn|F|||136|u:136:cup:cups
Peas|F|||134|u:134:cup:cups
Brussels sprouts|P|||88|lb
Eggplant|P|||82|lb
Butternut squash|P|||140|lb
Cauliflower|P|||107|u:575:head:heads
Edamame|F|y|beans|0|u:155:cup:cups
Beets|P|||136|lb
Collards|P|||72|u:250:bunch:bunches
Leeks|P|||89|n
Green onions|P|||100|n
Artichokes|F|||168|u:168:cup:cups
Pesto|C|dn|dairy|0|t
Hot sauce|C|||0|t
Mustard|C|||0|t
Peanut butter|C|n||0|t
Cashews|C|n||0|oz
Walnuts|C|n||0|oz
Pecans|C|n||0|oz
Sesame seeds|C|t||0|t
Tahini|C|t||0|t
Capers|C|||0|t
Chicken broth|C||poultry|0|u:240:cup:cups
Vegetable broth|C|||0|u:240:cup:cups
Tomato paste|C|||0|t
Honey|C||honey|0|t
Barbecue sauce|C|||0|t
Breadcrumbs|B|gd|dairy|0|t
Whole-wheat bread|B|g||0|n
Whole-wheat buns|B|g||0|n
Whole-wheat tortillas|B|g||0|n
Whole-wheat pasta|B|g||0|u:1060:1 lb box:1 lb boxes
Egg noodles|B|ge|eggs|0|u:950:12 oz bag:12 oz bags
Quinoa|B|||0|u:555:cup dry:cups dry
White rice|B|||0|u:474:cup dry:cups dry
Kidney beans|C||beans|0|u:260:15 oz can:15 oz cans
Oats|B|g||0|u:81:cup:cups
Apples|P|||0|n
Bananas|P|||0|n
Oranges|P|||0|n
Strawberries|P|||0|lb
Canola oil|C|||0|t`.split('\n').map(r => { const [n, ...x] = r.split('|'); return [n, x]; }));
// Things to add when a plate alone is not enough food. name, units, allergens, food styles
const EXTRAS: [string, number, string[], string[]][] = [
  ['Greek yogurt', 1, ['d'], ['keto', 'med', 'any']], ['Eggs', 2, ['e'], ['keto', 'med', 'any']], ['Cheddar', 1, ['d'], ['keto', 'any']], ['Almonds', 1, ['n'], ['keto', 'med', 'plant', 'any']], ['Pumpkin seeds', 1, [], ['keto', 'med', 'plant', 'any']],
  ['Avocado', 0.5, [], ['keto', 'med', 'plant', 'any']], ['Olive oil', 1, [], ['keto', 'med', 'plant', 'any']], ['Raspberries', 0.5, [], ['keto', 'med', 'plant', 'any']], ['Blueberries', 1, [], ['med', 'plant', 'any']], ['Brown rice', 1, [], ['med', 'plant', 'any']]];

export type Item = { name: string; g: number; label: string };
const quarter = (n: number) => { const w = Math.floor(n + 1e-9), f = ({ 25: '¼', 50: '½', 75: '¾' } as Record<number, string>)[Math.round((n - w) * 100)] || ''; return f ? (w ? w + f : f) : String(Math.round(n * 10) / 10); };
export const item = (name: string, units: number): Item => { const [, , one, many, g] = FOODS[name], n = Math.max(0.25, Math.round(units * 4) / 4); return { name, g: n * g, label: `${quarter(n)} ${n <= 1 ? one : many}` }; };
export const extras = (style: string, avoid: string[]): Item[] => EXTRAS.filter(e => e[3].includes(style) && !e[2].some(a => avoid.includes(a))).map(e => item(e[0], e[1]));

export type Amount = { v: number; part: boolean }; // part: some food in it has no USDA value, so the true amount is higher
export const amounts = (items: Item[]): Amount[] => NUTS.map((_, k) => items.reduce<Amount>((a, x) => { const v = FOODS[x.name][5][k]; return v === null ? { v: a.v, part: a.part || x.g >= 5 } : { v: a.v + (v * x.g) / 100, part: a.part }; }, { v: 0, part: false }));
export const netCarbs = (a: Amount[]) => Math.max(0, a[4].v - a[5].v);
export const show = (k: number, a: Amount): string => {
  const [, , unit] = NUTS[k]; if (a.part && a.v < 0.005) return 'No data';
  const v = a.v, r = k === 0 || v >= 20 ? Math.round(v) : v >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100;
  return (r === 0 && v > 0 ? 'under 0.01' : r.toLocaleString()) + (unit ? ' ' + unit : '') + (a.part ? '+' : '');
};
export const percent = (k: number, a: Amount) => NUTS[k][3] ? Math.round((a.v / NUTS[k][3]) * 100) : null;
// The vitamins and minerals that this gives most of, against the Daily Value. Sodium is left out, as a limit and not a goal.
export const bestOf = (a: Amount[], n = 4): string[] => NUTS.map((x, k) => ({ x, p: percent(k, a[k]) || 0 })).filter(o => o.x[4] !== 'macro' && o.x[0] !== 'na' && o.p >= 20).sort((p, q) => q.p - p.p).slice(0, n).map(o => o.x[1]);
export const LIMITS = ['sat', 'na', 'chol']; // Daily Values that are a ceiling, not a goal
// A usual amount, for a food opened from the grocery list
const USUAL: Record<string, number> = { 'Firm tofu': 4, Asparagus: 6, Olives: 10, Salsa: 2, Eggs: 2, Garlic: 2, Avocado: 0.5 };
export const usual = (name: string) => item(name, FOODS[name][2] === 'oz cooked' ? 4 : USUAL[name] || 1);
export const NOTE: Record<string, string> = {
  Shrimp: 'The sodium figure is for shrimp with no salt added (USDA 15271). Much frozen shrimp is packed in salt water and has several times the sodium, so check the label.',
  Salmon: 'These figures are for farmed Atlantic salmon. Wild salmon is leaner.', 'Pork sausage': 'Brands differ a lot in salt and added sugar, so check the label.', 'Beef broth': 'Brands differ a lot in salt. Check the label.',
  Salsa: 'Brands differ. Check the label for added sugar.', 'Tomato sauce': 'Brands differ. Check the label for added sugar and salt.', 'Coconut milk': 'This is full-fat canned coconut milk, not the carton drink.', Mayonnaise: 'Brands differ. Check the label.', 'Firm tofu': 'Calcium depends on how the tofu was set. Check the label.',
  'Cauliflower rice': 'Riced cauliflower has the same values as the plain vegetable.', 'Ground beef': 'These figures are for 80% lean beef. Leaner beef has less fat and fewer calories.', 'Greek yogurt': 'These figures are for plain whole-milk yogurt.' };
// A line for people who said they have a condition or take medicine.
export const caution = (flags: string[], a: Amount[]): string => [flags.includes('meds') && (percent(22, a[22]) || 0) >= 20 ? 'High in vitamin K. If you take warfarin, keep your intake steady and ask your clinician.' : '', flags.includes('organ') && a[12].v >= 400 ? `This has ${show(12, a[12])} of potassium. If you have kidney disease, ask your clinician how much is right for you.` : ''].filter(Boolean).join(' ');
