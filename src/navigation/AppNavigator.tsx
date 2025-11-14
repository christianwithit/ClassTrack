import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Screens
import DashboardScreen from '../screens/DashboardScreen';
import TimetableScreen from '../screens/TimetableScreen';
import AssignmentsScreen from '../screens/AssignmentsScreen';
import GroupsScreen from '../screens/GroupsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TimetableEntryForm from '../screens/TimetableEntryForm';
import AssignmentForm from '../screens/AssignmentForm';

import { Colors } from '../constants/colors';

export type RootStackParamList = {
  MainTabs: undefined;
  AddTimetableEntry: undefined;
  EditTimetableEntry: { entryId: string };
  AddAssignment: undefined;
  EditAssignment: { assignmentId: string };
  AssignmentDetails: { assignmentId: string };
  GroupDetails: { groupId: string };
};

export type TabParamList = {
  Dashboard: undefined;
  Timetable: undefined;
  Assignments: undefined;
  Groups: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function MainTabs() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }} edges={['bottom']}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'home';

            if (route.name === 'Dashboard') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Timetable') {
              iconName = focused ? 'calendar' : 'calendar-outline';
            } else if (route.name === 'Assignments') {
              iconName = focused ? 'list' : 'list-outline';
            } else if (route.name === 'Groups') {
              iconName = focused ? 'people' : 'people-outline';
            } else if (route.name === 'Profile') {
              iconName = focused ? 'person' : 'person-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textSecondary,
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: Colors.border,
            paddingTop: 8,
            height: 60,
          },
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Timetable" component={TimetableScreen} />
        <Tab.Screen name="Assignments" component={AssignmentsScreen} />
        <Tab.Screen name="Groups" component={GroupsScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </SafeAreaView>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="MainTabs" 
          component={MainTabs} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="AddTimetableEntry" 
          component={TimetableEntryForm} 
          options={{ 
            headerShown: false,
            presentation: 'modal' 
          }}
        />
        <Stack.Screen 
          name="EditTimetableEntry" 
          component={TimetableEntryForm} 
          options={{ 
            headerShown: false,
            presentation: 'modal' 
          }}
        />
        <Stack.Screen 
          name="AddAssignment" 
          component={AssignmentForm} 
          options={{ 
            headerShown: false,
            presentation: 'modal' 
          }}
        />
        <Stack.Screen 
          name="EditAssignment" 
          component={AssignmentForm} 
          options={{ 
            headerShown: false,
            presentation: 'modal' 
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
