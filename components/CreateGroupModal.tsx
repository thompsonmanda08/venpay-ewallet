// import { X } from 'lucide-react-native';
// import React, { useState } from 'react';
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
// } from 'react-native';

// import { colors } from '@/constants/colors';
// import { Group } from '@/types';
// import { Input } from './ui/input';
// import { Button } from './ui/button';
// import { createNewGroup, updateGroup } from '@/services/group-actions';
// import { notify } from './ui/toast-container';
// import { useQueryClient } from '@tanstack/react-query';
// import { QUERY_KEYS } from '@/constants';
// import { useTheme } from './providers/theme-provider';

// interface CreateGroupModalProps {
//   visible: boolean;
//   onClose: () => void;
//   initialValues?: Partial<Group>;
// }

// export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
//   visible,
//   onClose,
//   initialValues,
// }) => {
//   const queryClient = useQueryClient();
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [formData, setFormData] = useState<
//     Omit<
//       Group,
//       | 'id'
//       | 'lists'
//       | 'members'
//       | 'lists_count'
//       | 'owner_id'
//       | 'created_at'
//       | 'owner'
//       | 'members_count'
//     >
//   >({
//     name: initialValues?.name || '',
//     description: initialValues?.description || '',
//   });
//   const { theme } = useTheme();

//   function updateFormData(fields: Partial<Group>) {
//     setFormData((prev) => {
//       return {
//         ...prev,
//         ...fields,
//       };
//     });
//   }

//   const handleSave = async () => {
//     if (!formData.name.trim()) return;

//     const payload = {
//       name: formData.name.trim(),
//       description: formData.description?.trim() || undefined,
//     };

//     setIsSubmitting(true);
//     const response = initialValues
//       ? await updateGroup(payload)
//       : await createNewGroup(payload);

//     if (response?.success) {
//       notify({
//         title: 'Success',
//         message: `Group ${initialValues ? 'updated' : 'created'} successfully`,
//         type: 'success',
//       });
//       queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.GROUP_LISTS] });
//     } else {
//       notify({
//         title: 'Failed',
//         message: `Failed to ${initialValues ? 'update' : 'create'} a group`,
//         type: 'error',
//       });
//     }

//     setIsSubmitting(false);
//     resetForm();
//     onClose();
//   };

//   const resetForm = () => {
//     setIsSubmitting(false);
//     updateFormData({
//       name: '',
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
//         <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
//           <View className="flex-1 bg-foreground/5 dark:bg-dark-background/80 backdrop-blur-sm justify-end">
//             <View
//               style={{
//                 paddingBottom: Platform.OS === 'ios' ? 40 : 24,
//                 maxHeight: '80%',
//               }}
//               className="bg-card dark:bg-dark-card rounded-t-3xl"
//             >
//               <View
//                 // style={styles.header}
//                 className="flex-row items-center border-b border-border dark:border-dark-border py-4 relative"
//               >
//                 <Text
//                   // style={styles.headerTitle}
//                   className="text-lg font-semibold text-foreground dark:text-dark-foreground px-4"
//                 >
//                   {initialValues ? 'Edit Group' : 'New Group'}
//                 </Text>
//                 <TouchableOpacity
//                   // style={styles.closeButton}
//                   className="absolute right-4 p-2"
//                   onPress={onClose}
//                 >
//                   <X size={20} color={colors.textSecondary} />
//                 </TouchableOpacity>
//               </View>

//               <ScrollView className="p-4">
//                 <Input
//                   label="Name"
//                   value={formData.name}
//                   onChangeText={(name) => updateFormData({ name })}
//                   placeholder="Enter group name"
//                   placeholderTextColor={colors.placeholder}
//                   autoFocus
//                 />
//                 <Input
//                   label="Description"
//                   // style={[styles.textArea]}
//                   value={formData.description}
//                   onChangeText={(description) =>
//                     updateFormData({ description })
//                   }
//                   placeholder="Add description"
//                   placeholderTextColor={colors.placeholder}
//                   multiline
//                   numberOfLines={Platform.OS === 'ios' ? 0 : 2}
//                   textAlignVertical="top"
//                 />

//                 <Button
//                   onPress={handleSave}
//                   isLoading={isSubmitting}
//                   disabled={!formData.name.trim() || isSubmitting}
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
