import { day2input } from "./day2input";

const day2p1 = (rawInput: string) => {
  const waypoints = "roygbv".split("");
  const waypointIndexes: Record<string, number> = waypoints.reduce(
    (acc, val, i) => ({
      ...acc,
      [val]: i,
    }),
    {},
  );
  let currentWaypoint = "r";
  let distance = 0;
  for (const nextWaypoint of rawInput) {
    const currentWaypointIndex = waypointIndexes[currentWaypoint];
    const nextWaypointIndex = waypointIndexes[nextWaypoint];
    let currentDistance = nextWaypointIndex - currentWaypointIndex;
    if (currentDistance <= 0) {
      currentDistance += waypoints.length;
    }
    distance += currentDistance;
    currentWaypoint = nextWaypoint;
  }
  return distance;
};

const day2p2 = (rawInput: string) => {
  const input = rawInput.split("");
  const waypoints = "roygbv".split("");
  const waypointIndexes: Record<string, number> = waypoints.reduce(
    (acc, val, i) => ({
      ...acc,
      [val]: i,
    }),
    {},
  );
  const waypointCounts: Record<string, number> = {};
  for (const waypoint of waypoints) {
    waypointCounts[waypoint] ??= 0;
  }
  for (const waypoint of input) {
    waypointCounts[waypoint]++;
  }

  const calcFurthestPerWaypoint = (waypoint: string): string[] => {
    const startIndex = waypointIndexes[waypoint];
    const furthest: string[] = [];
    const n = waypoints.length;
    for (let i = 0; i < n; i++) {
      let index = startIndex - i + n;
      if (index >= n) {
        index -= n;
      }
      furthest.push(waypoints[index]);
    }
    return furthest;
  };
  const furthestPerWaypoint: Record<string, string[]> = waypoints.reduce(
    (acc, val) => ({
      ...acc,
      [val]: calcFurthestPerWaypoint(val),
    }),
    {},
  );
  let currentWaypoint = "r";
  let distance = 0;
  for (let i = 0; i < rawInput.length; i++) {
    let curIndex = 0;
    while (
      waypointCounts[furthestPerWaypoint[currentWaypoint][curIndex]] === 0
    ) {
      curIndex++;
    }
    const nextWaypoint = furthestPerWaypoint[currentWaypoint][curIndex];

    waypointCounts[nextWaypoint]--;
    currentWaypoint = nextWaypoint;
    distance += waypoints.length - curIndex;
  }
  return distance;
};

// console.log(day2p1("obbvb"));
// console.log(day2p1(smallRawInput1));
// console.log(day2p1(smallRawInput2));
// console.log(day2p1(smallRawInput3));
console.log(day2p1(day2input));

// console.log(day2p2("rybryb"));
// console.log(day2p2("vrvbvg"));
// console.log(day2p2("groovyyoyo"));
// console.log(day2p2("roygbvroygbvroygbv"));
console.log(day2p2(day2input));
