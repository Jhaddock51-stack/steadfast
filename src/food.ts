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
  "Shrimp": ["15151", "Crustaceans, shrimp, mixed species, cooked, moist heat (may have been previously frozen)", "oz cooked", "oz cooked", 28.35, [119,22.78,1.7,0.521,1.52,0,0,211,91,0.32,37,306,170,947,1.63,0.258,0.049,49.5,90,0,0.1,2.2,0.4,0.032,0.024,2.678,0.519,0.242,24,1.66,135.4]],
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
};
// One serving's sides, in each food's own unit. The first ingredient of a meal is its main food, sized by portion() instead.
const SIDES: Record<string, [string, number][]> = {
  'Taco bowl': [['Cauliflower rice', 1.5], ['Salsa', 4], ['Avocado', 0.5], ['Lettuce', 1]],
  'Sheet-pan chicken thighs': [['Broccoli', 2], ['Olive oil', 1], ['Lemon', 1]],
  'Unstuffed pepper skillet': [['Bell peppers', 1], ['Onion', 0.25], ['Tomato sauce', 0.25]],
  'Bunless burgers and slaw': [['Cabbage', 2], ['Mayonnaise', 2], ['Pickles', 1]],
  'Salmon and asparagus': [['Asparagus', 8], ['Olive oil', 1], ['Lemon', 1]],
  'Flank steak and salad': [['Salad greens', 3], ['Cucumber', 0.5], ['Olive oil', 1.5]],
  'Pot roast with radishes': [['Radishes', 1], ['Carrots', 0.5], ['Beef broth', 0.5]],
  'Pork chops and green beans': [['Green beans', 1.5], ['Garlic', 2], ['Olive oil', 1]],
  'Sausage and cabbage skillet': [['Cabbage', 2], ['Onion', 0.25]],
  'Garlic shrimp and zucchini': [['Zucchini', 2], ['Garlic', 2], ['Olive oil', 1.5]],
  'Vegetable frittata': [['Spinach', 2], ['Mushrooms', 1], ['Feta', 1]],
  'Egg roll in a bowl': [['Cabbage', 2], ['Tamari', 1], ['Sesame oil', 2]],
  'Crispy tofu and broccoli': [['Broccoli', 2], ['Garlic', 2], ['Olive oil', 1.5]],
  'Tofu coconut curry': [['Coconut milk', 0.5], ['Spinach', 2], ['Curry powder', 2]],
  'Herb egg salad lettuce cups': [['Mayonnaise', 2], ['Celery', 1], ['Lettuce', 2]],
  'Turkey meatballs and squash': [['Eggs', 0.5], ['Spaghetti squash', 1], ['Tomato sauce', 0.25]],
  'Chicken, rice and beans': [['Brown rice', 1], ['Black beans', 0.5], ['Salsa', 4]],
  'Beef and potato stew': [['Potatoes', 1], ['Carrots', 1], ['Beef broth', 1]],
  'Pork tenderloin and sweet potato': [['Sweet potatoes', 1], ['Green beans', 1]],
  'Fish tacos': [['Corn tortillas', 3], ['Cabbage', 1], ['Lime', 1]],
  'Shrimp and rice bowl': [['Brown rice', 1], ['Cucumber', 0.5], ['Lime', 1]],
  'Eggs, potatoes and greens': [['Potatoes', 1], ['Spinach', 2], ['Onion', 0.25]],
  'Lentil soup': [['Carrots', 1], ['Celery', 1], ['Canned tomatoes', 0.5]],
  'Chickpea and cucumber salad': [['Cucumber', 1], ['Tomatoes', 1], ['Olive oil', 1.5]],
  'White bean and kale skillet': [['Kale', 4], ['Garlic', 2], ['Olive oil', 1.5]],
  'Black bean chili': [['Canned tomatoes', 0.5], ['Bell peppers', 1], ['Onion', 0.5]],
  'Chickpea coconut curry': [['Coconut milk', 0.5], ['Spinach', 2], ['Brown rice', 1]],
  'Tofu rice bowl': [['Brown rice', 1], ['Broccoli', 1.5], ['Lime', 1]],
  'Baked cod and tomatoes': [['Tomatoes', 1], ['Olives', 8], ['Olive oil', 1.5]],
  'Chicken and chickpea tray bake': [['Chickpeas', 0.5], ['Tomatoes', 1], ['Lemon', 1]] };
// Things to add when a plate alone is not enough food. name, units, allergens, food styles
const EXTRAS: [string, number, string[], string[]][] = [
  ['Greek yogurt', 1, ['d'], ['keto', 'med', 'any']], ['Eggs', 2, ['e'], ['keto', 'med', 'any']], ['Cheddar', 1, ['d'], ['keto', 'any']], ['Almonds', 1, ['n'], ['keto', 'med', 'plant', 'any']], ['Pumpkin seeds', 1, [], ['keto', 'med', 'plant', 'any']],
  ['Avocado', 0.5, [], ['keto', 'med', 'plant', 'any']], ['Olive oil', 1, [], ['keto', 'med', 'plant', 'any']], ['Raspberries', 0.5, [], ['keto', 'med', 'plant', 'any']], ['Blueberries', 1, [], ['med', 'plant', 'any']], ['Brown rice', 1, [], ['med', 'plant', 'any']]];

export type Item = { name: string; g: number; label: string };
const quarter = (n: number) => { const w = Math.floor(n + 1e-9), f = ({ 25: '¼', 50: '½', 75: '¾' } as Record<number, string>)[Math.round((n - w) * 100)] || ''; return f ? (w ? w + f : f) : String(Math.round(n * 10) / 10); };
export const item = (name: string, units: number): Item => { const [, , one, many, g] = FOODS[name], n = Math.max(0.25, Math.round(units * 4) / 4); return { name, g: n * g, label: `${quarter(n)} ${n <= 1 ? one : many}` }; };
// Grams of the main food. It follows portion() in body.ts: the same share of the protein target and the same limits.
function mainItem(name: string, food: string, protein: number, meals: number): Item {
  const g = (protein / meals) * 0.7, fit = (v: number, lo: number, hi: number) => Math.round(Math.min(hi, Math.max(lo, v)));
  if (food === 'eggs') return item(name, fit(g / 6, 2, 5));
  if (food === 'beans') return item(name, Math.min(2, Math.max(1, Math.round((g / 15) * 2) / 2)));
  return item(name, food === 'tofu' ? fit(g / 3, 5, 14) : food === 'fish' || food === 'shell' ? fit(g / 6, 4, 14) : fit(g / 7, 3, 14));
}
// One plate. With one meal a day the sides are half as large again.
export const plate = (meal: { n: string; p: string; i: string[] }, protein: number, meals: number): Item[] => [mainItem(meal.i[0], meal.p, protein, meals), ...(SIDES[meal.n] || []).map(([n, u]) => item(n, u * (meals === 1 ? 1.5 : 1)))];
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
  Shrimp: 'Sodium depends on the brand. Much frozen shrimp is packed with salt, which this figure includes. Shrimp with no added salt has far less.',
  Salmon: 'These figures are for farmed Atlantic salmon. Wild salmon is leaner.', 'Pork sausage': 'Brands differ a lot in salt and added sugar, so check the label.', 'Beef broth': 'Brands differ a lot in salt. Check the label.',
  Salsa: 'Brands differ. Check the label for added sugar.', 'Tomato sauce': 'Brands differ. Check the label for added sugar and salt.', 'Coconut milk': 'This is full-fat canned coconut milk, not the carton drink.', Mayonnaise: 'Brands differ. Check the label.', 'Firm tofu': 'Calcium depends on how the tofu was set. Check the label.',
  'Cauliflower rice': 'Riced cauliflower has the same values as the plain vegetable.', 'Ground beef': 'These figures are for 80% lean beef. Leaner beef has less fat and fewer calories.', 'Greek yogurt': 'These figures are for plain whole-milk yogurt.' };
// A line for people who said they have a condition or take medicine.
export const caution = (flags: string[], a: Amount[]): string => [flags.includes('meds') && (percent(22, a[22]) || 0) >= 20 ? 'High in vitamin K. If you take warfarin, keep your intake steady and ask your clinician.' : '', flags.includes('organ') && a[12].v >= 400 ? `This has ${show(12, a[12])} of potassium. If you have kidney disease, ask your clinician how much is right for you.` : ''].filter(Boolean).join(' ');
