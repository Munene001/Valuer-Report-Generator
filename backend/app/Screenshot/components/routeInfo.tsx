interface RouteInfoProps {
    routeInfo: {
      roadName: string | null;
      distance: string | null;
      duration: string | null;
    };
  }
  
  export default function RouteInfo({ routeInfo }: RouteInfoProps) {
    if (!routeInfo.roadName) return null;
  
    return (
      <div className="w-full bg-green-50 p-4 rounded-lg border border-green-200">
        <h3 className="font-semibold text-green-800 mb-1">Route Information</h3>
        <p className="text-green-700">
          Access Road: <span className="font-semibold">{routeInfo.roadName}</span>
        </p>
        {routeInfo.distance && (
          <p className="text-green-700">
            Distance: <span className="font-semibold">{routeInfo.distance}</span>
          </p>
        )}
        {routeInfo.duration && (
          <p className="text-green-700">
            Estimated Time: <span className="font-semibold">{routeInfo.duration}</span>
          </p>
        )}
        <p className="text-green-600 text-sm">
          Green line shows driving route from property centroid to nearest road
        </p>
      </div>
    );
  }