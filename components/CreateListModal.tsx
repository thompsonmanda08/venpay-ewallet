// import { X } from 'lucide-react-native';
// import React, { useRef, useState } from 'react';
// import {
//   StyleSheet,
//   Text,
//   View,
//   Modal,
//   TextInput,
//   TouchableOpacity,
//   TouchableWithoutFeedback,
//   Keyboard,
//   Platform,
//   ScrollView,
//   KeyboardAvoidingView,
//   TextInput as RNTextInput,
// } from 'react-native';

// import { colors } from '@/constants/colors';
// import { Group, TodoList } from '@/types';
// import { Input } from './ui/input';
// import { useGroups } from '@/hooks/use-query-hooks';
// import { cn } from '@/lib/utils';
// import { useLocalSearchParams } from 'expo-router';
// import { Button } from './ui/button';
// import { createNewList, updateList } from '@/services/list-actions';
// import { notify } from './ui/toast-container';
// import { QUERY_KEYS } from '@/constants';
// import { useQueryClient } from '@tanstack/react-query';
// import { useTheme } from './providers/theme-provider';

// const colorOptions = [
//   '#4A6FA5', // Primary
//   '#F9C784', // Accent
//   '#95D5B2', // Success
//   '#F08080', // Danger
//   '#9CB4CC', // Secondary
//   '#6366F1', // Indigo
//   '#10B981', // Emerald
//   '#F59E0B', // Amber
//   '#EF4444', // Red
//   '#8B5CF6', // Violet
// ];

// interface CreateListModalProps {
//   visible: boolean;
//   onClose: () => void;
//   initialValues?: TodoList;
// }

// export const CreateListModal: React.FC<CreateListModalProps> = ({
//   visible,
//   onClose,
//   initialValues,
// }) => {
//   const queryClient = useQueryClient();
//   const params = useLocalSearchParams<{ groupId?: string }>();
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [selectedGroupId, setSelectedGroupId] = useState<string | undefined>(
//     params.groupId,
//   );

//   // const { data: groupsRes } = useGroups();
//   // const userGroups = (groupsRes?.data || []) as Group[];

//   const [formData, setFormData] = useState<
//     Omit<
//       TodoList,
//       | 'id'
//       | 'todo_items'
//       | 'todo_items_count'
//       | 'completed_count'
//       | 'created_at'
//       | 'updated_at'
//       | 'owner'
//       | 'created_by'
//       | 'shared_with'
//       | 'shared_with_count'
//     >
//   >({
//     name: initialValues?.name || '',
//     description: initialValues?.description || '',
//     color: initialValues?.color || colorOptions[0],
//     group_id: initialValues?.group_id || '',
//   });
//   const { theme } = useTheme();

//   const titleInputRef = useRef<RNTextInput>(null);
//   const descriptionInputRef = useRef<RNTextInput>(null);

//   function updateFormData(fields: Partial<TodoList>) {
//     setFormData((prev) => {
//       return {
//         ...prev,
//         ...fields,
//       };
//     });
//   }

//   const handleSave = async () => {
//     const name = formData?.name?.trim() || '';
//     const description = formData?.description?.trim() || '';
//     const color = formData?.color || colorOptions[0];
//     const group_id = formData?.group_id || '';

//     if (!name) return;

//     const payload = {
//       name,
//       description,
//       color,
//       group_id,
//     };

//     setIsSubmitting(true);

//     const response = initialValues
//       ? await updateList(payload, initialValues?.id)
//       : await createNewList(payload);

//     if (response?.success) {
//       notify({
//         title: 'Success',
//         message: `Todo List ${initialValues ? 'updated' : 'created'} successfully`,
//         type: 'success',
//       });
//       queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER_LISTS] });
//     } else {
//       notify({
//         title: 'Failed',
//         message: `Failed to ${initialValues ? 'update' : 'create'} a list`,
//         type: 'error',
//       });
//     }

//     setIsSubmitting(false);

//     resetForm();
//     onClose();
//   };

//   const resetForm = () => {
//     updateFormData({
//       name: '',
//       color: '',
//       description: '',
//     });
//   };

//   return (
//     <Modal
//       visible={visible}
//       transparent
//       animationType="slide"
//       onRequestClose={onClose}
//     >
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         className="flex-1"
//         enabled
//         keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20} // Adjust as needed
//       >
//         <TouchableWithoutFeedback
//         // onPress={Keyboard.dismiss}
//         >
//           <View className="flex-1 bg-foreground/5 dark:bg-dark-background/80 backdrop-blur-sm justify-end">
//             <View
//               style={{
//                 // backgroundColor: colors.card,
//                 // borderTopLeftRadius: 20,
//                 // borderTopRightRadius: 20,
//                 paddingBottom: Platform.OS === 'ios' ? 40 : 24,
//                 maxHeight: '80%',
//               }}
//               className={
//                 'w-full rounded-t-3xl absolute bottom-0 bg-card dark:bg-dark-card'
//               }
//             >
//               <View className="py-6 relative border-b border-border dark:border-dark-border">
//                 <Text className="text-lg font-semibold text-foreground dark:text-dark-foreground px-4 text-center">
//                   {initialValues ? 'Edit List' : 'Create New List'}
//                 </Text>
//                 <TouchableOpacity
//                   className="absolute right-4 top-4 p-2"
//                   onPress={onClose}
//                 >
//                   <X size={20} color={colors.textSecondary} />
//                 </TouchableOpacity>
//               </View>

//               <ScrollView className="p-4">
//                 <View className="flex-col gap-4">
//                   <Input
//                     label="List Name"
//                     value={formData?.name}
//                     onChangeText={(name) => updateFormData({ name })}
//                     placeholder="Enter list name"
//                     autoFocus
//                     ref={titleInputRef}
//                     returnKeyType="next"
//                     onSubmitEditing={() => descriptionInputRef.current?.focus()}
//                   />

//                   <Input
//                     label="Description (optional)"
//                     value={formData?.description}
//                     onChangeText={(description) =>
//                       updateFormData({ description })
//                     }
//                     placeholder="Add a description"
//                     multiline
//                     numberOfLines={Platform.OS === 'ios' ? 0 : 2}
//                     textAlignVertical="top"
//                     returnKeyType="done"
//                     ref={descriptionInputRef}
//                     onSubmitEditing={() => Keyboard.dismiss()}
//                   />
//                 </View>

//                 {/* COLOR CHOICE */}
//                 <View className="mb-4">
//                   <Text className="font-semibold text-foreground dark:text-dark-foreground my-4 mb-2">
//                     Select a Color
//                   </Text>
//                   <View
//                     style={{
//                       flexDirection: 'row',
//                       flexWrap: 'wrap',
//                       marginTop: 8,
//                     }}
//                   >
//                     {colorOptions.map((colorOption) => (
//                       <TouchableOpacity
//                         key={colorOption}
//                         style={[
//                           {
//                             width: 64,
//                             height: 64,
//                             borderRadius: 30,
//                             marginRight: 12,
//                             marginBottom: 12,
//                             backgroundColor: colorOption,
//                           },

//                           formData?.color === colorOption && {
//                             borderWidth: 3,
//                             borderColor: '#fff',
//                             shadowColor: '#000',
//                             shadowOffset: { width: 0, height: 2 },
//                             shadowOpacity: 0.3,
//                             shadowRadius: 3,
//                             elevation: 5,
//                           },
//                         ]}
//                         onPress={() => updateFormData({ color: colorOption })}
//                       />
//                     ))}
//                   </View>
//                 </View>

//                 {/* TODO: ADD A GROUP TO A LIST */}
//                 {/* {userGroups.length > 0 && !params.groupId && (
//                   <View style={styles.formGroup}>
//                     <Text style={styles.label}>Add to Group (optional)</Text>
//                     <View style={styles.groupOptions}>
//                       <TouchableOpacity
//                         style={[
//                           styles.groupOption,
//                           selectedGroupId === undefined &&
//                             styles.selectedGroupOption,
//                         ]}
//                         onPress={() => setSelectedGroupId(undefined)}
//                       >
//                         <Text
//                           style={[
//                             styles.groupOptionText,
//                             selectedGroupId === undefined &&
//                               styles.selectedGroupOptionText,
//                           ]}
//                         >
//                           None
//                         </Text>
//                       </TouchableOpacity>

//                       {userGroups.map((group) => (
//                         <TouchableOpacity
//                           key={group.id}
//                           className={cn('mb-5', {
//                             'border border-primary':
//                               selectedGroupId === group.id,
//                           })}
//                           onPress={() => updateFormData({ group_id: group.id })}
//                         >
//                           <Text
//                             style={[
//                               styles.groupOptionText,
//                               selectedGroupId === group.id &&
//                                 styles.selectedGroupOptionText,
//                             ]}
//                           >
//                             {group.name}
//                           </Text>
//                         </TouchableOpacity>
//                       ))}
//                     </View>
//                   </View>
//                 )} */}

//                 <Button
//                   isLoading={isSubmitting}
//                   onPress={handleSave}
//                   disabled={!formData?.name?.trim() || isSubmitting}
//                 >
//                   {initialValues ? 'Update' : 'Create'}
//                 </Button>
//               </ScrollView>
//             </View>
//           </View>
//         </TouchableWithoutFeedback>
//       </KeyboardAvoidingView>
//     </Modal>
//   );
// };
