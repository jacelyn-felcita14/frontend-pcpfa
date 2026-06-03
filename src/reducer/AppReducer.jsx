const AppReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ACTIVITIES':
      return { ...state, activities: action.payload, loading: false, error: '' };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'ADD_ACTIVITY':
      return { ...state, activities: [action.payload, ...state.activities] };
    case 'DELETE_ACTIVITY':
      return {
        ...state,
        activities: state.activities.filter((activity) => activity.id !== action.payload)
      };
    case 'TOGGLE_GOAL':
      return {
        ...state,
        activities: state.activities.map((activity) =>
          activity.id === action.payload
            ? { ...activity, goalAchieved: !activity.goalAchieved }
            : activity
        )
      };
    case 'TOGGLE_FAVORITE':
      return {
        ...state,
        activities: state.activities.map((activity) =>
          activity.id === action.payload
            ? { ...activity, favorite: !activity.favorite }
            : activity
        )
      };
    case 'SET_SEARCH_TEXT':
      return { ...state, searchText: action.payload };
    case 'SET_FILTER_TEXT':
      return { ...state, filterText: action.payload };
    case 'LOGIN_SUCCESS':
      return { ...state, user: action.payload, loading: false };
    case 'REGISTER_SUCCESS':
      return { ...state, user: action.payload, loading: false };
    case 'LOGOUT':
      return { ...state, user: null };
    default:
      return state;
  }
};

export default AppReducer;
