import React from 'react';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { MainTabParamList, MAIN_ROUTES } from '../constants/routes';
import RadialMenu from '../components/footer/RadialMenu';

import HomeScreen     from '../screens/Main/HomeScreen';
import ScheduleScreen from '../screens/Main/ScheduleScreen';
import CoursesScreen  from '../screens/Main/CoursesScreen';
import SavedScreen    from '../screens/Main/SavedScreen';
import ProfileScreen  from '../screens/Main/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderTabBar = ({ state }: BottomTabBarProps) => (
  <RadialMenu activeRoute={state.routes[state.index].name} />
);

const MainNavigator = () => (
  <Tab.Navigator //container الخاص بالتبويبات
    initialRouteName={MAIN_ROUTES.HOME}
    tabBar={renderTabBar}
    screenOptions={{
      headerShown: false,
    }}
  >
    <Tab.Screen
      name={MAIN_ROUTES.HOME}
      component={HomeScreen}
    />

    <Tab.Screen
      name={MAIN_ROUTES.COURSES}
      component={CoursesScreen}
    />

    <Tab.Screen
      name={MAIN_ROUTES.SAVED}
      component={SavedScreen}
    />

    <Tab.Screen
      name={MAIN_ROUTES.PROFILE}
      component={ProfileScreen}
    />

    <Tab.Screen
      name={MAIN_ROUTES.SCHEDULE}
      component={ScheduleScreen}
    />

  </Tab.Navigator>
);

export default MainNavigator;