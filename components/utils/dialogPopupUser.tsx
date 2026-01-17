import React, { useEffect, useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Switch } from '../ui/switch';
import {
  PencilIcon,
  UserIcon,
  BadgeIcon,
  MailIcon,
  MapIcon,
  LockIcon,
} from 'lucide-react';
import AlertShowMessage from './alertShowMessage';
import { useUtilsStore } from '@/store/global/utils';
import useAuthStore from '@/store/global/user';
import { toast } from 'sonner';
import { set } from 'date-fns';
// import { useDivisionStore } from '@/store/global/divisions';
// import { useDepartmentStore } from '@/store/global/departments';
// import { useBranchStore } from '@/store/global/branches';

const DialogPopupUser = () => {
  const [newUserDialogOpen, setNewUserDialogOpen] = useState(false);

  const [statusMessageForm, setStatusMessageForm] = useState<boolean>(false);
  const [titleAlert, setTitleAlert] = useState<string>('');
  const [descriptionAlert, setDescriptionAlert] = useState<string>('');
  const [statusMessageAlert, setStatusMessageAlert] = useState<
    'error' | 'warning'
  >('error');

  // state users
  const [selectedRole, setSelectedRole] = useState<number | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<number | null>(null);
  const [selectedState, setSelectedState] = useState<number | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<number | null>(null);
  const [selectedDivision, setSelectedDivision] = useState<number | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<number | null>(
    null
  );
  const [usernameForm, setUsernameForm] = useState<string>('');
  const [firstNameForm, setFirstNameForm] = useState<string>('');
  const [lastNameForm, setLastNameForm] = useState<string>('');
  const [emailForm, setEmailForm] = useState<string>('');
  const [passwordForm, setPasswordForm] = useState<string>('');
  const [isActiveForm, setIsActiveForm] = useState<boolean>(true);

  const dialogPopupNewUserModal = useUtilsStore((state) => state.dialogNewUser);
  const rolesDropdownList = useUtilsStore((state) => state.rolesList);
//   const branchesList = useBranchStore((state) => state.branchesList);
//   const divisionsList = useDivisionStore((state) => state.divisionsList);
//   const departmentsList = useDepartmentStore((state) => state.departmentsList);
  const getRolesList = useUtilsStore((state) => state.getFnRoles);
//   const getFnAllBranches = useBranchStore((state) => state.getFnAllBranches);
//   const getFnAllDivisions = useDivisionStore(
//     (state) => state.getFnAllDivisions
//   );
//   const getFnAllDepartments = useDepartmentStore(
//     (state) => state.getFnAllDepartments
//   );
  const setDialogFNNewUserPopup = useUtilsStore(
    (state) => state.setFNewUserDialog
  );
  const createUser = useAuthStore((state) => state.postNewUser);
  const getUserListCard = useAuthStore((state) => state.getFnUserList);

  // Handle branch selection
  const handleBranchChange = (branchId: number) => {
    setSelectedBranch(branchId);
    // const selectedBranchData = branchesList.find(
    //   (branch) => branch.id === branchId
    // );
    // if (selectedBranchData) {
    //   setSelectedRegion(selectedBranchData.region_id);
    //   setSelectedState(selectedBranchData.state_id);
    //   setSelectedCompany(selectedBranchData.company_id);
    // }
  };

  const handleAddNewSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const newUserData = {
      username: usernameForm,
      firstName: firstNameForm,
      lastName: lastNameForm,
      email: emailForm,
      password: passwordForm,
      roleId: selectedRole,
      company_id: selectedCompany,
      regionId: selectedRegion,
      stateId: selectedState,
      branchId: selectedBranch,
      divisionId: selectedDivision,
      departmentId: selectedDepartment,
      img_url: '',
    };
    const response = await createUser(newUserData);
    if (response.ok) {
      toast.success('Success! New user created successfully!');
      setDialogFNNewUserPopup(false);
      setUsernameForm('');
      setFirstNameForm('');
      setLastNameForm('');
      setPasswordForm('');
      setEmailForm('');
      setSelectedRole(null);
      setSelectedRegion(null);
      setSelectedState(null);
      setSelectedBranch(null);
      setSelectedCompany(null);
      setSelectedDivision(null);
      setSelectedDepartment(null);
      setIsActiveForm(true);
      getUserListCard();
    } else {
      toast.error('Error! Something went wrong while creating the user!');
      setStatusMessageForm(true);
      setTitleAlert('Something Went Wrong');
      setStatusMessageAlert('error');
      setDescriptionAlert(response.originalError.message);
    }
  };

  const handleCancelAddNewUser = () => {
    setDialogFNNewUserPopup(false);
    setUsernameForm('');
    setFirstNameForm('');
    setLastNameForm('');
    setEmailForm('');
    setPasswordForm('');
    setSelectedRole(null);
    setSelectedRegion(null);
    setSelectedState(null);
    setSelectedBranch(null);
    setSelectedCompany(null);
    setSelectedDivision(null);
    setSelectedDepartment(null);
    setIsActiveForm(true);
    setStatusMessageForm(false);
  };

  useEffect(() => {
    // console.log('newUserDialogOpen', newUserDialogOpen);
    setNewUserDialogOpen(dialogPopupNewUserModal);
  }, [newUserDialogOpen, dialogPopupNewUserModal]);

  useEffect(() => {
    getRolesList();
    // getFnAllBranches();
    // getFnAllDivisions();
    // getFnAllDepartments();
  }, []);

  return (
    null
  );
};

export default DialogPopupUser;
