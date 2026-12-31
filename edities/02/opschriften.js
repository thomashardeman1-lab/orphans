/*
  DE OPSCHRIFTEN, vooraf uit de foto's gehaald. beeld = een plaatje met enkel de letters (zwart = muur, wit = letter).
  x, y, b, h = waar het opschrift op de foto staat (0 tot 1), letter = hoe hoog een letter is.
*/
const OPSCHRIFTEN = {
  "4994": [{"x": 0.3221, "y": 0.2238, "b": 0.5276, "h": 0.1411, "letter": 0.0292, "beeld": "../beeld/02/4994-opschrift-1.png"}],
  "217087": [{"x": 0.124, "y": 0.3, "b": 0.72, "h": 0.4192, "letter": 0.1579, "beeld": "../beeld/02/217087-opschrift-1.png"}],
  "31297": [{"x": 0.2009, "y": 0.5726, "b": 0.18, "h": 0.0523, "letter": 0.0254, "beeld": "../beeld/02/31297-opschrift-1.png"}, {"x": 0.5079, "y": 0.5686, "b": 0.3847, "h": 0.0728, "letter": 0.0728, "beeld": "../beeld/02/31297-opschrift-2.png"}],
  "5842": [{"x": 0.279, "y": 0.6742, "b": 0.2982, "h": 0.0526, "letter": 0.018, "beeld": "../beeld/02/5842-opschrift-1.png"}],
  "51824": [{"x": 0.3145, "y": 0.156, "b": 0.0569, "h": 0.3146, "letter": 0.0428, "beeld": "../beeld/02/51824-opschrift-1.png"}],
  "214939": [{"x": 0.3557, "y": 0.2327, "b": 0.3456, "h": 0.0379, "letter": 0.0335, "beeld": "../beeld/02/214939-opschrift-1.png"}],
  "217061": [{"x": 0.1928, "y": 0.2013, "b": 0.7471, "h": 0.134, "letter": 0.1158, "beeld": "../beeld/02/217061-opschrift-1.png"}],
  "31391": [{"x": 0.5978, "y": 0.5384, "b": 0.2328, "h": 0.0441, "letter": 0.0223, "beeld": "../beeld/02/31391-opschrift-1.png"}],
  "31276": [{"x": 0.5023, "y": 0.6119, "b": 0.0678, "h": 0.0241, "letter": 0.0106, "beeld": "../beeld/02/31276-opschrift-1.png"}],
  "30828": [{"x": 0.1666, "y": 0.4209, "b": 0.0362, "h": 0.0442, "letter": 0.0197, "beeld": "../beeld/02/30828-opschrift-1.png"}, {"x": 0.2846, "y": 0.4096, "b": 0.0288, "h": 0.0342, "letter": 0.0342, "beeld": "../beeld/02/30828-opschrift-2.png"}, {"x": 0.1644, "y": 0.5832, "b": 0.0334, "h": 0.0294, "letter": 0.0268, "beeld": "../beeld/02/30828-opschrift-3.png"}, {"x": 0.2714, "y": 0.569, "b": 0.0537, "h": 0.0332, "letter": 0.029, "beeld": "../beeld/02/30828-opschrift-4.png"}, {"x": 0.3729, "y": 0.5988, "b": 0.3452, "h": 0.0603, "letter": 0.038, "beeld": "../beeld/02/30828-opschrift-5.png"}, {"x": 0.0, "y": 0.6396, "b": 0.1281, "h": 0.0497, "letter": 0.029, "beeld": "../beeld/02/30828-opschrift-6.png"}],
  "81148": [{"x": 0.4546, "y": 0.4447, "b": 0.4274, "h": 0.0804, "letter": 0.0262, "beeld": "../beeld/02/81148-opschrift-1.png"}],
  "45030": [{"x": 0.2579, "y": 0.6278, "b": 0.4583, "h": 0.12, "letter": 0.0329, "beeld": "../beeld/02/45030-opschrift-1.png"}, {"x": 0.3829, "y": 0.202, "b": 0.1714, "h": 0.1001, "letter": 0.0365, "beeld": "../beeld/02/45030-opschrift-2.png"}],
  "9698": [{"x": 0.2333, "y": 0.6179, "b": 0.5734, "h": 0.08, "letter": 0.0298, "beeld": "../beeld/02/9698-opschrift-1.png"}],
  "217072": [{"x": 0.0577, "y": 0.2586, "b": 0.8977, "h": 0.4419, "letter": 0.1418, "beeld": "../beeld/02/217072-opschrift-1.png"}],
  "31557": [{"x": 0.1332, "y": 0.4203, "b": 0.7629, "h": 0.0426, "letter": 0.0317, "beeld": "../beeld/02/31557-opschrift-1.png"}, {"x": 0.9101, "y": 0.4044, "b": 0.0491, "h": 0.0447, "letter": 0.0447, "beeld": "../beeld/02/31557-opschrift-2.png"}],
  "208093": [{"x": 0.4483, "y": 0.415, "b": 0.1512, "h": 0.0209, "letter": 0.02, "beeld": "../beeld/02/208093-opschrift-1.png"}],
  "201024": [{"x": 0.42, "y": 0.3229, "b": 0.0519, "h": 0.1908, "letter": 0.0277, "beeld": "../beeld/02/201024-opschrift-1.png"}],
  "52758": [{"x": 0.1172, "y": 0.5769, "b": 0.2358, "h": 0.0628, "letter": 0.0261, "beeld": "../beeld/02/52758-opschrift-1.png"}],
  "30265": [{"x": 0.681, "y": 0.3803, "b": 0.2284, "h": 0.0541, "letter": 0.0194, "beeld": "../beeld/02/30265-opschrift-1.png"}, {"x": 0.7378, "y": 0.635, "b": 0.1455, "h": 0.0178, "letter": 0.0069, "beeld": "../beeld/02/30265-opschrift-2.png"}, {"x": 0.33, "y": 0.6381, "b": 0.0813, "h": 0.0187, "letter": 0.0066, "beeld": "../beeld/02/30265-opschrift-3.png"}],
  "87488": [{"x": 0.327, "y": 0.5271, "b": 0.6077, "h": 0.0388, "letter": 0.0279, "beeld": "../beeld/02/87488-opschrift-1.png"}],
  "308654": [{"x": 0.585, "y": 0.3733, "b": 0.2422, "h": 0.1025, "letter": 0.0267, "beeld": "../beeld/02/308654-opschrift-1.png"}],
  "30921": [{"x": 0.2428, "y": 0.5723, "b": 0.1316, "h": 0.0304, "letter": 0.0174, "beeld": "../beeld/02/30921-opschrift-1.png"}, {"x": 0.6625, "y": 0.5745, "b": 0.0722, "h": 0.0333, "letter": 0.0156, "beeld": "../beeld/02/30921-opschrift-2.png"}],
  "303411": [{"x": 0.0275, "y": 0.1, "b": 0.84, "h": 0.7093, "letter": 0.1097, "beeld": "../beeld/02/303411-opschrift-1.png"}],
  "217063": [{"x": 0.239, "y": 0.2356, "b": 0.6261, "h": 0.4164, "letter": 0.1668, "beeld": "../beeld/02/217063-opschrift-1.png"}]
};
